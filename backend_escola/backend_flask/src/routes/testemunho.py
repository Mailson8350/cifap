from flask import Blueprint, request, jsonify
from src.models.testemunho import Testemunho
from src.database import db
from src.routes.utils_guard import ensure_institution_active_and_feature

testemunho_bp = Blueprint('testemunho', __name__)

@testemunho_bp.route('/api/testemunhos', methods=['GET'])
def get_testemunhos():
    try:
        testemunhos = Testemunho.query.all()
        return jsonify([testemunho.to_dict() for testemunho in testemunhos])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@testemunho_bp.route('/api/testemunhos/publicados', methods=['GET'])
def get_testemunhos_publicados():
    try:
        testemunhos = Testemunho.query.filter_by(publicado=True).all()
        return jsonify([testemunho.to_dict() for testemunho in testemunhos])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@testemunho_bp.route('/api/testemunhos/<int:id>', methods=['GET'])
def get_testemunho(id):
    try:
        testemunho = Testemunho.query.get_or_404(id)
        return jsonify(testemunho.to_dict())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@testemunho_bp.route('/api/testemunhos', methods=['POST'])
def create_testemunho():
    try:
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id'), 'enable_testimonials')
        if not ok:
            return jsonify({'error': reason}), 403
        
        testemunho = Testemunho(
            nome=data['nome'],
            cargo=data['cargo'],
            conteudo=data['conteudo'],
            imagem_url=data.get('imagem_url'),
            avaliacao=data.get('avaliacao', 5),
            publicado=data.get('publicado', False)
        )
        
        db.session.add(testemunho)
        db.session.commit()
        
        return jsonify(testemunho.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@testemunho_bp.route('/api/testemunhos/<int:id>', methods=['PUT'])
def update_testemunho(id):
    try:
        testemunho = Testemunho.query.get_or_404(id)
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id') or getattr(testemunho, 'institution_id', None), 'enable_testimonials')
        if not ok:
            return jsonify({'error': reason}), 403
        
        if 'nome' in data:
            testemunho.nome = data['nome']
        if 'cargo' in data:
            testemunho.cargo = data['cargo']
        if 'conteudo' in data:
            testemunho.conteudo = data['conteudo']
        if 'imagem_url' in data:
            testemunho.imagem_url = data['imagem_url']
        if 'avaliacao' in data:
            testemunho.avaliacao = data['avaliacao']
        if 'publicado' in data:
            testemunho.publicado = data['publicado']
        
        db.session.commit()
        
        return jsonify(testemunho.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@testemunho_bp.route('/api/testemunhos/<int:id>', methods=['DELETE'])
def delete_testemunho(id):
    try:
        testemunho = Testemunho.query.get_or_404(id)
        ok, reason = ensure_institution_active_and_feature(getattr(testemunho, 'institution_id', None), 'enable_testimonials')
        if not ok:
            return jsonify({'error': reason}), 403
        db.session.delete(testemunho)
        db.session.commit()
        
        return jsonify({'message': 'Testemunho excluído com sucesso'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@testemunho_bp.route('/api/testemunhos/<int:id>/toggle-publish', methods=['PATCH'])
def toggle_publish_testemunho(id):
    try:
        testemunho = Testemunho.query.get_or_404(id)
        testemunho.publicado = not testemunho.publicado
        db.session.commit()
        
        return jsonify(testemunho.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500 