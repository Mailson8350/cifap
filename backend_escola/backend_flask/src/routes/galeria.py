from flask import Blueprint, request, jsonify, current_app
from src.models.galeria import Galeria
from src.database import db
from sqlalchemy import distinct
import os
import uuid
from werkzeug.utils import secure_filename
from src.config import allowed_file
from src.routes.utils_guard import ensure_institution_active_and_feature

galeria_bp = Blueprint('galeria', __name__)

@galeria_bp.route('/api/galeria', methods=['GET'])
def get_galeria():
    try:
        galeria_items = Galeria.query.all()
        return jsonify([item.to_dict() for item in galeria_items])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@galeria_bp.route('/api/galeria/publicados', methods=['GET'])
def get_galeria_publicados():
    try:
        galeria_items = Galeria.query.filter_by(publicado=True).all()
        return jsonify([item.to_dict() for item in galeria_items])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@galeria_bp.route('/api/galeria/categoria/<categoria>', methods=['GET'])
def get_galeria_por_categoria(categoria):
    try:
        galeria_items = Galeria.query.filter_by(categoria=categoria).all()
        return jsonify([item.to_dict() for item in galeria_items])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@galeria_bp.route('/api/galeria/categorias', methods=['GET'])
def get_categorias():
    try:
        categorias = db.session.query(distinct(Galeria.categoria)).filter(Galeria.categoria.isnot(None)).all()
        return jsonify([cat[0] for cat in categorias])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@galeria_bp.route('/api/galeria/<int:id>', methods=['GET'])
def get_galeria_item(id):
    try:
        item = Galeria.query.get_or_404(id)
        return jsonify(item.to_dict())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@galeria_bp.route('/api/galeria/upload', methods=['POST'])
def upload_imagem():
    try:
        # Verificar se há arquivo na requisição
        if 'file' not in request.files:
            return jsonify({'error': 'Nenhum arquivo enviado'}), 400
        
        file = request.files['file']
        
        # Verificar se o arquivo foi selecionado
        if file.filename == '':
            return jsonify({'error': 'Nenhum arquivo selecionado'}), 400
        
        # Verificar se o arquivo é permitido
        if not allowed_file(file.filename):
            return jsonify({'error': 'Tipo de arquivo não permitido'}), 400
        
        # Gerar nome único para o arquivo
        filename = secure_filename(file.filename)
        unique_filename = f"{uuid.uuid4().hex}_{filename}"
        
        # Salvar o arquivo
        file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], unique_filename)
        file.save(file_path)
        
        # Retornar a URL da imagem
        image_url = f"/uploads/{unique_filename}"
        
        return jsonify({
            'success': True,
            'filename': unique_filename,
            'url': image_url
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@galeria_bp.route('/api/galeria', methods=['POST'])
def create_galeria_item():
    try:
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id'), 'enable_gallery')
        if not ok:
            return jsonify({'error': reason}), 403
        
        item = Galeria(
            titulo=data['titulo'],
            descricao=data.get('descricao'),
            imagem_url=data['imagem_url'],
            categoria=data.get('categoria'),
            publicado=data.get('publicado', False)
        )
        
        db.session.add(item)
        db.session.commit()
        
        return jsonify(item.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@galeria_bp.route('/api/galeria/<int:id>', methods=['PUT'])
def update_galeria_item(id):
    try:
        item = Galeria.query.get_or_404(id)
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id') or getattr(item, 'institution_id', None), 'enable_gallery')
        if not ok:
            return jsonify({'error': reason}), 403
        
        if 'titulo' in data:
            item.titulo = data['titulo']
        if 'descricao' in data:
            item.descricao = data['descricao']
        if 'imagem_url' in data:
            item.imagem_url = data['imagem_url']
        if 'categoria' in data:
            item.categoria = data['categoria']
        if 'publicado' in data:
            item.publicado = data['publicado']
        
        db.session.commit()
        
        return jsonify(item.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@galeria_bp.route('/api/galeria/<int:id>', methods=['DELETE'])
def delete_galeria_item(id):
    try:
        item = Galeria.query.get_or_404(id)
        ok, reason = ensure_institution_active_and_feature(getattr(item, 'institution_id', None), 'enable_gallery')
        if not ok:
            return jsonify({'error': reason}), 403
        
        # Tentar excluir o arquivo de imagem se existir
        if item.imagem_url and item.imagem_url.startswith('/uploads/'):
            filename = item.imagem_url.replace('/uploads/', '')
            file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            if os.path.exists(file_path):
                os.remove(file_path)
        
        db.session.delete(item)
        db.session.commit()
        
        return jsonify({'message': 'Item da galeria excluído com sucesso'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@galeria_bp.route('/api/galeria/<int:id>/toggle-publish', methods=['PATCH'])
def toggle_publish_galeria_item(id):
    try:
        item = Galeria.query.get_or_404(id)
        item.publicado = not item.publicado
        db.session.commit()
        
        return jsonify(item.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500 