import os
import uuid
from flask import Blueprint, request, jsonify, current_app
from src.models.curso import Curso
from src.models.course_document import CourseDocument
from src.database import db
from src.routes.utils_guard import ensure_institution_active_and_feature
from werkzeug.utils import secure_filename
from src.config import allowed_course_document

curso_bp = Blueprint('curso', __name__)

@curso_bp.route('/api/cursos', methods=['GET'])
def get_cursos():
    """Listar todos os cursos"""
    try:
        status = request.args.get('status')
        area = request.args.get('area')
        query = Curso.query
        
        if status:
            query = query.filter_by(status=status)
        if area:
            query = query.filter_by(area=area)
        
        cursos = query.order_by(Curso.nome.asc()).all()
        return jsonify([curso.to_dict() for curso in cursos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@curso_bp.route('/api/cursos/<int:id>', methods=['GET'])
def get_curso(id):
    """Obter curso por ID"""
    try:
        curso = Curso.query.get_or_404(id)
        return jsonify(curso.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@curso_bp.route('/api/cursos', methods=['POST'])
def create_curso():
    """Criar novo curso"""
    try:
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id'), 'enable_courses')
        if not ok:
            return jsonify({'error': reason}), 403
        
        curso = Curso(
            nome=data['nome'],
            descricao=data['descricao'],
            area=data.get('area'),
            duracao=data.get('duracao'),
            coordenador_id=data.get('coordenador_id'),
            status=data.get('status', 'ativo')
        )
        
        db.session.add(curso)
        db.session.commit()
        
        return jsonify(curso.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@curso_bp.route('/api/cursos/<int:id>', methods=['PUT'])
def update_curso(id):
    """Atualizar curso"""
    try:
        curso = Curso.query.get_or_404(id)
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id') or getattr(curso, 'institution_id', None), 'enable_courses')
        if not ok:
            return jsonify({'error': reason}), 403
        
        curso.nome = data.get('nome', curso.nome)
        curso.descricao = data.get('descricao', curso.descricao)
        curso.area = data.get('area', curso.area)
        curso.duracao = data.get('duracao', curso.duracao)
        curso.coordenador_id = data.get('coordenador_id', curso.coordenador_id)
        curso.status = data.get('status', curso.status)
        
        db.session.commit()
        return jsonify(curso.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@curso_bp.route('/api/cursos/<int:id>', methods=['DELETE'])
def delete_curso(id):
    """Deletar curso"""
    try:
        curso = Curso.query.get_or_404(id)
        ok, reason = ensure_institution_active_and_feature(getattr(curso, 'institution_id', None), 'enable_courses')
        if not ok:
            return jsonify({'error': reason}), 403

        # Remover arquivos associados aos documentos do curso
        uploads_root = current_app.config['UPLOAD_FOLDER']
        course_folder = os.path.join(uploads_root, 'courses')
        for documento in curso.documentos:
            file_path = os.path.join(course_folder, documento.filename)
            if os.path.exists(file_path):
                os.remove(file_path)

        db.session.delete(curso)
        db.session.commit()
        return jsonify({'message': 'Curso deletado com sucesso'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@curso_bp.route('/api/cursos/<int:curso_id>/documentos', methods=['GET'])
def listar_documentos_curso(curso_id):
    """Listar documentos anexados a um curso"""
    try:
        Curso.query.get_or_404(curso_id)
        documentos = CourseDocument.query.filter_by(curso_id=curso_id).order_by(CourseDocument.criado_em.desc()).all()
        return jsonify([doc.to_dict() for doc in documentos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@curso_bp.route('/api/cursos/<int:curso_id>/documentos', methods=['POST'])
def anexar_documento_curso(curso_id):
    """Anexar um novo documento ao curso"""
    try:
        curso = Curso.query.get_or_404(curso_id)

        if 'file' not in request.files:
            return jsonify({'error': 'Nenhum arquivo enviado'}), 400

        file = request.files['file']

        if file.filename == '':
            return jsonify({'error': 'Nenhum arquivo selecionado'}), 400

        if not allowed_course_document(file.filename):
            return jsonify({'error': 'Tipo de arquivo não permitido'}), 400

        filename = secure_filename(file.filename)
        extension = os.path.splitext(filename)[1].lower()
        unique_name = f"{uuid.uuid4().hex}{extension}"

        uploads_root = current_app.config['UPLOAD_FOLDER']
        course_folder = os.path.join(uploads_root, 'courses')
        os.makedirs(course_folder, exist_ok=True)

        file_path = os.path.join(course_folder, unique_name)
        file.save(file_path)

        url = f"/uploads/courses/{unique_name}"
        titulo = request.form.get('titulo') or os.path.splitext(file.filename)[0]
        tamanho = os.path.getsize(file_path)

        documento = CourseDocument(
            curso_id=curso.id,
            titulo=titulo,
            filename=unique_name,
            original_name=file.filename,
            mime_type=file.mimetype,
            tamanho=tamanho,
            url=url
        )

        db.session.add(documento)
        db.session.commit()

        return jsonify(documento.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        # Tentar remover arquivo salvo em caso de erro
        try:
            if 'unique_name' in locals():
                uploads_root = current_app.config['UPLOAD_FOLDER']
                course_folder = os.path.join(uploads_root, 'courses')
                file_path = os.path.join(course_folder, unique_name)
                if os.path.exists(file_path):
                    os.remove(file_path)
        except Exception:
            pass
        return jsonify({'error': str(e)}), 500


@curso_bp.route('/api/cursos/<int:curso_id>/documentos/<int:documento_id>', methods=['DELETE'])
def remover_documento_curso(curso_id, documento_id):
    """Remover documento anexado ao curso"""
    try:
        documento = CourseDocument.query.filter_by(id=documento_id, curso_id=curso_id).first_or_404()

        uploads_root = current_app.config['UPLOAD_FOLDER']
        course_folder = os.path.join(uploads_root, 'courses')
        file_path = os.path.join(course_folder, documento.filename)

        if os.path.exists(file_path):
            os.remove(file_path)

        db.session.delete(documento)
        db.session.commit()

        return jsonify({'message': 'Documento removido com sucesso'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@curso_bp.route('/api/cursos/ativos', methods=['GET'])
def get_cursos_ativos():
    """Listar apenas cursos ativos"""
    try:
        cursos = Curso.query.filter_by(status='ativo').order_by(Curso.nome.asc()).all()
        return jsonify([curso.to_dict() for curso in cursos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@curso_bp.route('/api/cursos/areas', methods=['GET'])
def get_areas():
    """Listar todas as áreas de cursos"""
    try:
        areas = db.session.query(Curso.area).distinct().filter(Curso.area.isnot(None)).all()
        return jsonify([area[0] for area in areas]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

