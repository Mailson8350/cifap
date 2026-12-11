from flask import Blueprint, request, jsonify
from src.models.evento import Evento
from src.database import db
from datetime import datetime
from src.routes.utils_guard import ensure_institution_active_and_feature

evento_bp = Blueprint('evento', __name__)

@evento_bp.route('/api/eventos', methods=['GET'])
def get_eventos():
    """Listar todos os eventos"""
    try:
        status = request.args.get('status')
        query = Evento.query
        
        if status:
            query = query.filter_by(status=status)
        
        eventos = query.order_by(Evento.data_inicio.asc()).all()
        return jsonify([evento.to_dict() for evento in eventos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@evento_bp.route('/api/eventos/<int:id>', methods=['GET'])
def get_evento(id):
    """Obter evento por ID"""
    try:
        evento = Evento.query.get_or_404(id)
        return jsonify(evento.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@evento_bp.route('/api/eventos', methods=['POST'])
def create_evento():
    """Criar novo evento"""
    try:
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id'), 'enable_events')
        if not ok:
            return jsonify({'error': reason}), 403
        
        evento = Evento(
            titulo=data['titulo'],
            descricao=data['descricao'],
            data_inicio=datetime.fromisoformat(data['data_inicio']),
            data_fim=datetime.fromisoformat(data['data_fim']) if data.get('data_fim') else None,
            local=data.get('local'),
            imagem_url=data.get('imagem_url'),
            organizador_id=data.get('organizador_id'),
            status=data.get('status', 'agendado')
        )
        
        db.session.add(evento)
        db.session.commit()
        
        return jsonify(evento.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@evento_bp.route('/api/eventos/<int:id>', methods=['PUT'])
def update_evento(id):
    """Atualizar evento"""
    try:
        evento = Evento.query.get_or_404(id)
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id') or getattr(evento, 'institution_id', None), 'enable_events')
        if not ok:
            return jsonify({'error': reason}), 403
        
        evento.titulo = data.get('titulo', evento.titulo)
        evento.descricao = data.get('descricao', evento.descricao)
        evento.local = data.get('local', evento.local)
        evento.imagem_url = data.get('imagem_url', evento.imagem_url)
        evento.status = data.get('status', evento.status)
        
        if 'data_inicio' in data:
            evento.data_inicio = datetime.fromisoformat(data['data_inicio'])
        if 'data_fim' in data:
            evento.data_fim = datetime.fromisoformat(data['data_fim']) if data['data_fim'] else None
        
        db.session.commit()
        return jsonify(evento.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@evento_bp.route('/api/eventos/<int:id>', methods=['DELETE'])
def delete_evento(id):
    """Deletar evento"""
    try:
        evento = Evento.query.get_or_404(id)
        ok, reason = ensure_institution_active_and_feature(getattr(evento, 'institution_id', None), 'enable_events')
        if not ok:
            return jsonify({'error': reason}), 403
        db.session.delete(evento)
        db.session.commit()
        return jsonify({'message': 'Evento deletado com sucesso'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@evento_bp.route('/api/eventos/proximos', methods=['GET'])
def get_eventos_proximos():
    """Listar eventos futuros"""
    try:
        agora = datetime.utcnow()
        eventos = Evento.query.filter(
            Evento.data_inicio >= agora,
            Evento.status == 'agendado'
        ).order_by(Evento.data_inicio.asc()).all()
        return jsonify([evento.to_dict() for evento in eventos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

