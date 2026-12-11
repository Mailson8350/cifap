from flask import Blueprint, request, jsonify
from src.models.contato import Contato, db

contato_bp = Blueprint('contato', __name__)

@contato_bp.route('/contatos', methods=['GET'])
def get_contatos():
    """Listar todos os contatos"""
    try:
        status = request.args.get('status')
        query = Contato.query
        
        if status:
            query = query.filter_by(status=status)
        
        contatos = query.order_by(Contato.data_envio.desc()).all()
        return jsonify([contato.to_dict() for contato in contatos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@contato_bp.route('/contatos/<int:id>', methods=['GET'])
def get_contato(id):
    """Obter contato por ID"""
    try:
        contato = Contato.query.get_or_404(id)
        return jsonify(contato.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@contato_bp.route('/contatos', methods=['POST'])
def create_contato():
    """Criar novo contato"""
    try:
        data = request.get_json()
        
        contato = Contato(
            nome=data['nome'],
            email=data['email'],
            telefone=data.get('telefone'),
            assunto=data.get('assunto'),
            mensagem=data['mensagem']
        )
        
        db.session.add(contato)
        db.session.commit()
        
        return jsonify(contato.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@contato_bp.route('/contatos/<int:id>', methods=['PUT'])
def update_contato(id):
    """Atualizar contato"""
    try:
        contato = Contato.query.get_or_404(id)
        data = request.get_json()
        
        contato.status = data.get('status', contato.status)
        
        db.session.commit()
        return jsonify(contato.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@contato_bp.route('/contatos/<int:id>', methods=['DELETE'])
def delete_contato(id):
    """Deletar contato"""
    try:
        contato = Contato.query.get_or_404(id)
        db.session.delete(contato)
        db.session.commit()
        return jsonify({'message': 'Contato deletado com sucesso'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@contato_bp.route('/contatos/<int:id>/status', methods=['PUT'])
def update_status_contato(id):
    """Atualizar apenas o status do contato"""
    try:
        contato = Contato.query.get_or_404(id)
        data = request.get_json()
        
        contato.status = data['status']
        
        db.session.commit()
        return jsonify(contato.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@contato_bp.route('/contatos/novos', methods=['GET'])
def get_contatos_novos():
    """Listar apenas contatos novos"""
    try:
        contatos = Contato.query.filter_by(status='novo').order_by(Contato.data_envio.desc()).all()
        return jsonify([contato.to_dict() for contato in contatos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@contato_bp.route('/contatos/estatisticas', methods=['GET'])
def get_estatisticas():
    """Obter estatísticas dos contatos"""
    try:
        total = Contato.query.count()
        novos = Contato.query.filter_by(status='novo').count()
        lidos = Contato.query.filter_by(status='lido').count()
        respondidos = Contato.query.filter_by(status='respondido').count()
        arquivados = Contato.query.filter_by(status='arquivado').count()
        
        return jsonify({
            'total': total,
            'novos': novos,
            'lidos': lidos,
            'respondidos': respondidos,
            'arquivados': arquivados
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

