from flask import Blueprint, request, jsonify
from src.models.noticia import Noticia
from src.database import db
from datetime import datetime
from src.routes.utils_guard import ensure_institution_active_and_feature

noticia_bp = Blueprint('noticia', __name__)

@noticia_bp.route('/api/noticias', methods=['GET'])
def get_noticias():
    """Listar todas as notícias"""
    try:
        status = request.args.get('status')
        query = Noticia.query
        
        if status:
            query = query.filter_by(status=status)
        
        noticias = query.order_by(Noticia.data_publicacao.desc()).all()
        return jsonify([noticia.to_dict() for noticia in noticias]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@noticia_bp.route('/api/noticias/<int:id>', methods=['GET'])
def get_noticia(id):
    """Obter notícia por ID"""
    try:
        noticia = Noticia.query.get_or_404(id)
        return jsonify(noticia.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@noticia_bp.route('/api/noticias', methods=['POST'])
def create_noticia():
    """Criar nova notícia"""
    try:
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id'), 'enable_news')
        if not ok:
            return jsonify({'error': reason}), 403
        
        noticia = Noticia(
            titulo=data['titulo'],
            conteudo=data['conteudo'],
            imagem_url=data.get('imagem_url'),
            autor_id=data['autor_id'],
            status=data.get('status', 'rascunho')
        )
        
        db.session.add(noticia)
        db.session.commit()
        
        return jsonify(noticia.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@noticia_bp.route('/api/noticias/<int:id>', methods=['PUT'])
def update_noticia(id):
    """Atualizar notícia"""
    try:
        noticia = Noticia.query.get_or_404(id)
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id') or getattr(noticia, 'institution_id', None), 'enable_news')
        if not ok:
            return jsonify({'error': reason}), 403
        
        noticia.titulo = data.get('titulo', noticia.titulo)
        noticia.conteudo = data.get('conteudo', noticia.conteudo)
        noticia.imagem_url = data.get('imagem_url', noticia.imagem_url)
        noticia.status = data.get('status', noticia.status)
        noticia.data_atualizacao = datetime.utcnow()
        
        db.session.commit()
        return jsonify(noticia.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@noticia_bp.route('/api/noticias/<int:id>', methods=['DELETE'])
def delete_noticia(id):
    """Deletar notícia"""
    try:
        noticia = Noticia.query.get_or_404(id)
        ok, reason = ensure_institution_active_and_feature(getattr(noticia, 'institution_id', None), 'enable_news')
        if not ok:
            return jsonify({'error': reason}), 403
        db.session.delete(noticia)
        db.session.commit()
        return jsonify({'message': 'Notícia deletada com sucesso'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@noticia_bp.route('/api/noticias/publicadas', methods=['GET'])
def get_noticias_publicadas():
    """Listar apenas notícias publicadas"""
    try:
        noticias = Noticia.query.filter_by(status='publicado').order_by(Noticia.data_publicacao.desc()).all()
        return jsonify([noticia.to_dict() for noticia in noticias]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

