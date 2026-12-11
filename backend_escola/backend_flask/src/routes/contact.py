#!/usr/bin/env python3
"""
Rotas para contacto
"""
from flask import Blueprint, request, jsonify
from src.database import db
from src.models.contato import Contato
from src.routes.utils_guard import ensure_institution_active_and_feature
from datetime import datetime

contact_bp = Blueprint('contact', __name__)

@contact_bp.route('/contact', methods=['POST'])
def send_contact_message():
    """Enviar mensagem de contacto"""
    try:
        data = request.get_json()
        ok, reason = ensure_institution_active_and_feature(data.get('institution_id'), 'enable_contacts')
        if not ok:
            return jsonify({'error': reason}), 403
        
        # Validar dados obrigatórios
        required_fields = ['name', 'email', 'subject', 'message']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'Campo obrigatório: {field}'}), 400
        
        # Criar nova mensagem de contacto
        new_contact = Contato(
            nome=data['name'],
            email=data['email'],
            assunto=data['subject'],
            mensagem=data['message'],
            data_envio=datetime.utcnow()
        )
        
        db.session.add(new_contact)
        db.session.commit()
        
        return jsonify({
            'message': 'Mensagem enviada com sucesso!',
            'id': new_contact.id
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro ao enviar mensagem', 'message': str(e)}), 500

@contact_bp.route('/contact', methods=['GET'])
def get_contact_messages():
    """Listar mensagens de contacto (apenas para admin)"""
    try:
        # TODO: Adicionar autenticação de admin
        contacts = Contato.query.order_by(Contato.data_envio.desc()).all()
        
        return jsonify([{
            'id': contact.id,
            'name': contact.nome,
            'email': contact.email,
            'subject': contact.assunto,
            'message': contact.mensagem,
            'created_at': contact.data_envio.isoformat() if contact.data_envio else None,
            'status': contact.status
        } for contact in contacts]), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro ao buscar mensagens', 'message': str(e)}), 500

@contact_bp.route('/contact/<int:contact_id>', methods=['GET'])
def get_contact_message(contact_id):
    """Obter mensagem específica (apenas para admin)"""
    try:
        # TODO: Adicionar autenticação de admin
        contact = Contato.query.get_or_404(contact_id)
        
        return jsonify({
            'id': contact.id,
            'name': contact.nome,
            'email': contact.email,
            'subject': contact.assunto,
            'message': contact.mensagem,
            'created_at': contact.data_envio.isoformat() if contact.data_envio else None,
            'status': contact.status
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro ao buscar mensagem', 'message': str(e)}), 500

@contact_bp.route('/contact/<int:contact_id>', methods=['DELETE'])
def delete_contact_message(contact_id):
    """Excluir mensagem (apenas para admin)"""
    try:
        # TODO: Adicionar autenticação de admin
        contact = Contato.query.get_or_404(contact_id)
        
        db.session.delete(contact)
        db.session.commit()
        
        return jsonify({'message': 'Mensagem excluída com sucesso'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro ao excluir mensagem', 'message': str(e)}), 500

@contact_bp.route('/contact/<int:contact_id>/status', methods=['PATCH'])
def update_contact_status(contact_id):
    """Atualizar status da mensagem (apenas para admin)"""
    try:
        # TODO: Adicionar autenticação de admin
        contact = Contato.query.get_or_404(contact_id)
        data = request.get_json()
        
        if 'status' not in data:
            return jsonify({'error': 'Status é obrigatório'}), 400
        
        valid_statuses = ['novo', 'lido', 'respondido', 'arquivado']
        if data['status'] not in valid_statuses:
            return jsonify({'error': 'Status inválido'}), 400
        
        contact.status = data['status']
        db.session.commit()
        
        return jsonify({
            'message': 'Status atualizado com sucesso',
            'status': contact.status
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro ao atualizar status', 'message': str(e)}), 500 