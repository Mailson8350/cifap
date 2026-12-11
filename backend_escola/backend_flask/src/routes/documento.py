from flask import Blueprint, request, jsonify
from src.models.documento import Documento
from src.database import db

documento_bp = Blueprint('documento', __name__)

@documento_bp.route('/documentos', methods=['GET'])
def get_documentos():
    """Listar todos os documentos"""
    try:
        candidatura_id = request.args.get('candidatura_id')
        tipo = request.args.get('tipo')
        query = Documento.query
        
        if candidatura_id:
            query = query.filter_by(candidatura_id=candidatura_id)
        if tipo:
            query = query.filter_by(tipo=tipo)
        
        documentos = query.order_by(Documento.data_upload.desc()).all()
        return jsonify([documento.to_dict() for documento in documentos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@documento_bp.route('/documentos/<int:id>', methods=['GET'])
def get_documento(id):
    """Obter documento por ID"""
    try:
        documento = Documento.query.get_or_404(id)
        return jsonify(documento.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@documento_bp.route('/documentos', methods=['POST'])
def create_documento():
    """Criar novo documento"""
    try:
        data = request.get_json()
        
        documento = Documento(
            titulo=data['titulo'],
            tipo=data['tipo'],
            url=data['url'],
            candidatura_id=data['candidatura_id']
        )
        
        db.session.add(documento)
        db.session.commit()
        
        return jsonify(documento.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@documento_bp.route('/documentos/<int:id>', methods=['PUT'])
def update_documento(id):
    """Atualizar documento"""
    try:
        documento = Documento.query.get_or_404(id)
        data = request.get_json()
        
        documento.titulo = data.get('titulo', documento.titulo)
        documento.tipo = data.get('tipo', documento.tipo)
        documento.url = data.get('url', documento.url)
        
        db.session.commit()
        return jsonify(documento.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@documento_bp.route('/documentos/<int:id>', methods=['DELETE'])
def delete_documento(id):
    """Deletar documento"""
    try:
        documento = Documento.query.get_or_404(id)
        db.session.delete(documento)
        db.session.commit()
        return jsonify({'message': 'Documento deletado com sucesso'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@documento_bp.route('/candidaturas/<int:candidatura_id>/documentos', methods=['GET'])
def get_documentos_candidatura(candidatura_id):
    """Listar documentos de uma candidatura específica"""
    try:
        documentos = Documento.query.filter_by(candidatura_id=candidatura_id).order_by(Documento.data_upload.desc()).all()
        return jsonify([documento.to_dict() for documento in documentos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@documento_bp.route('/documentos/tipos', methods=['GET'])
def get_tipos():
    """Listar todos os tipos de documentos"""
    try:
        tipos = db.session.query(Documento.tipo).distinct().all()
        return jsonify([tipo[0] for tipo in tipos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

