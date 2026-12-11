from flask import Blueprint, request, jsonify
from src.models.candidatura import Candidatura
from src.database import db
from src.routes.utils_guard import ensure_institution_active_and_feature

candidatura_bp = Blueprint('candidatura', __name__)

@candidatura_bp.route('/api/candidaturas', methods=['GET'])
def get_candidaturas():
    """Listar todas as candidaturas"""
    try:
        status = request.args.get('status')
        curso_id = request.args.get('curso_id')
        query = Candidatura.query
        
        if status:
            query = query.filter_by(status=status)
        if curso_id:
            query = query.filter_by(curso_id=curso_id)
        
        candidaturas = query.order_by(Candidatura.data_candidatura.desc()).all()
        return jsonify([candidatura.to_dict() for candidatura in candidaturas]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@candidatura_bp.route('/api/candidaturas/<int:id>', methods=['GET'])
def get_candidatura(id):
    """Obter candidatura por ID"""
    try:
        candidatura = Candidatura.query.get_or_404(id)
        return jsonify(candidatura.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@candidatura_bp.route('/api/candidaturas/codigo/<string:codigo>', methods=['GET'])
def get_candidatura_por_codigo(codigo):
    """Obter candidatura por código"""
    try:
        candidatura = Candidatura.query.filter_by(codigo_candidatura=codigo).first()
        if not candidatura:
            return jsonify({'error': 'Candidatura não encontrada'}), 404
        return jsonify(candidatura.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@candidatura_bp.route('/api/candidaturas', methods=['POST'])
def create_candidatura():
    """Criar nova candidatura"""
    try:
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id'), 'enable_applications')
        if not ok:
            return jsonify({'error': reason}), 403
        
        # Verificar se CPF já existe
        if Candidatura.query.filter_by(documento_cpf=data['documento_cpf']).first():
            return jsonify({'error': 'CPF já cadastrado'}), 400
        
        candidatura = Candidatura(
            nome_candidato=data['nome_candidato'],
            email=data['email'],
            telefone=data.get('telefone'),
            curso_id=data['curso_id'],
            documento_cpf=data['documento_cpf'],
            observacoes=data.get('observacoes')
        )
        
        db.session.add(candidatura)
        db.session.commit()
        
        return jsonify(candidatura.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@candidatura_bp.route('/api/candidaturas/<int:id>', methods=['PUT'])
def update_candidatura(id):
    """Atualizar candidatura"""
    try:
        candidatura = Candidatura.query.get_or_404(id)
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id') or getattr(candidatura, 'institution_id', None), 'enable_applications')
        if not ok:
            return jsonify({'error': reason}), 403
        
        candidatura.nome_candidato = data.get('nome_candidato', candidatura.nome_candidato)
        candidatura.email = data.get('email', candidatura.email)
        candidatura.telefone = data.get('telefone', candidatura.telefone)
        candidatura.status = data.get('status', candidatura.status)
        candidatura.observacoes = data.get('observacoes', candidatura.observacoes)
        
        db.session.commit()
        return jsonify(candidatura.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@candidatura_bp.route('/api/candidaturas/<int:id>', methods=['DELETE'])
def delete_candidatura(id):
    """Deletar candidatura"""
    try:
        candidatura = Candidatura.query.get_or_404(id)
        ok, reason = ensure_institution_active_and_feature(getattr(candidatura, 'institution_id', None), 'enable_applications')
        if not ok:
            return jsonify({'error': reason}), 403
        db.session.delete(candidatura)
        db.session.commit()
        return jsonify({'message': 'Candidatura deletada com sucesso'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@candidatura_bp.route('/api/candidaturas/<int:id>/status', methods=['PUT'])
def update_status_candidatura(id):
    """Atualizar apenas o status da candidatura"""
    try:
        candidatura = Candidatura.query.get_or_404(id)
        data = request.get_json()
        
        candidatura.status = data['status']
        if 'observacoes' in data:
            candidatura.observacoes = data['observacoes']
        
        db.session.commit()
        return jsonify(candidatura.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@candidatura_bp.route('/api/candidaturas/estatisticas', methods=['GET'])
def get_estatisticas():
    """Obter estatísticas das candidaturas"""
    try:
        total = Candidatura.query.count()
        pendentes = Candidatura.query.filter_by(status='pendente').count()
        em_analise = Candidatura.query.filter_by(status='em_analise').count()
        aprovadas = Candidatura.query.filter_by(status='aprovada').count()
        rejeitadas = Candidatura.query.filter_by(status='rejeitada').count()
        
        return jsonify({
            'total': total,
            'pendentes': pendentes,
            'em_analise': em_analise,
            'aprovadas': aprovadas,
            'rejeitadas': rejeitadas
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

