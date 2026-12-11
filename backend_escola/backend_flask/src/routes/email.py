from flask import Blueprint, request, jsonify
from src.database import db
from src.models.contato import Contato
from src.models.email_response import EmailResponse
from src.services.email_service import EmailService
from src.models.email_settings import EmailSettings
from datetime import datetime
import logging

email_bp = Blueprint('email', __name__)
email_service = EmailService()

@email_bp.route('/api/email/send-response', methods=['POST'])
def send_contact_response():
    """
    Envia resposta por email a uma mensagem de contacto
    """
    try:
        data = request.get_json()
        
        # Validar dados obrigatórios
        required_fields = ['contact_id', 'subject', 'message']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Campo obrigatório: {field}'}), 400
        
        contact_id = data['contact_id']
        subject = data['subject']
        message = data['message']
        
        # Buscar o contacto
        contact = Contato.query.get(contact_id)
        if not contact:
            return jsonify({'error': 'Contacto não encontrado'}), 404
        
        # Formatar a data da mensagem original
        from datetime import datetime
        original_date = contact.data_envio.strftime('%d/%m/%Y às %H:%M') if contact.data_envio else 'Data não disponível'
        
        # Enviar email
        result = email_service.send_contact_response(
            contact_email=contact.email,
            contact_name=contact.nome,
            original_subject=contact.assunto,
            response_subject=subject,
            response_message=message,
            original_date=original_date
        )
        
        # Salvar resposta no banco de dados
        email_response = EmailResponse(
            contact_id=contact_id,
            subject=subject,
            message=message,
            sent_successfully=result['success'],
            error_message=result.get('error')
        )
        
        db.session.add(email_response)
        
        # Atualizar status do contacto para 'respondido' se o email foi enviado com sucesso
        if result['success']:
            contact.status = 'respondido'
        
        db.session.commit()
        
        return jsonify({
            'success': result['success'],
            'message': result.get('message', result.get('error')),
            'email_response_id': email_response.id
        }), 200 if result['success'] else 500
        
    except Exception as e:
        logging.error(f"Erro ao enviar resposta por email: {str(e)}")
        return jsonify({'error': 'Erro interno do servidor'}), 500

@email_bp.route('/api/email/test-connection', methods=['POST'])
def test_email_connection():
    """
    Testa a conexão com o servidor SMTP
    """
    try:
        result = email_service.test_connection()
        
        return jsonify(result), 200 if result['success'] else 500
        
    except Exception as e:
        logging.error(f"Erro ao testar conexão SMTP: {str(e)}")
        return jsonify({'error': 'Erro interno do servidor'}), 500


@email_bp.route('/api/email/settings', methods=['GET'])
def get_email_settings():
    try:
        settings = EmailSettings.query.first()
        if not settings:
            settings = EmailSettings()
            db.session.add(settings)
            db.session.commit()
        return jsonify(settings.to_dict()), 200
    except Exception as e:
        return jsonify({'error': 'Erro ao obter configurações de email', 'message': str(e)}), 500


@email_bp.route('/api/email/settings', methods=['PUT'])
def update_email_settings():
    try:
        data = request.get_json() or {}
        settings = EmailSettings.query.first()
        if not settings:
            settings = EmailSettings()
            db.session.add(settings)

        if 'smtp_server' in data:
            settings.smtp_server = data['smtp_server']
        if 'smtp_port' in data:
            settings.smtp_port = int(data['smtp_port'])
        if 'sender_email' in data:
            settings.sender_email = data['sender_email']
        if 'sender_password' in data and data['sender_password']:
            settings.sender_password = data['sender_password']
        if 'sender_name' in data:
            settings.sender_name = data['sender_name']

        db.session.commit()
        return jsonify({'message': 'Configurações de email atualizadas com sucesso', 'data': settings.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro ao atualizar configurações de email', 'message': str(e)}), 500

@email_bp.route('/api/email/responses/<int:contact_id>', methods=['GET'])
def get_email_responses(contact_id):
    """
    Obtém todas as respostas de email para um contacto específico
    """
    try:
        # Verificar se o contacto existe
        contact = Contato.query.get(contact_id)
        if not contact:
            return jsonify({'error': 'Contacto não encontrado'}), 404
        
        # Buscar respostas de email
        responses = EmailResponse.query.filter_by(contact_id=contact_id).order_by(EmailResponse.sent_at.desc()).all()
        
        return jsonify({
            'contact': contact.to_dict(),
            'responses': [response.to_dict() for response in responses]
        }), 200
        
    except Exception as e:
        logging.error(f"Erro ao buscar respostas de email: {str(e)}")
        return jsonify({'error': 'Erro interno do servidor'}), 500

@email_bp.route('/api/email/responses', methods=['GET'])
def get_all_email_responses():
    """
    Obtém todas as respostas de email (com paginação)
    """
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        # Buscar respostas com paginação
        responses = EmailResponse.query.order_by(EmailResponse.sent_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'responses': [response.to_dict() for response in responses.items],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': responses.total,
                'pages': responses.pages,
                'has_next': responses.has_next,
                'has_prev': responses.has_prev
            }
        }), 200
        
    except Exception as e:
        logging.error(f"Erro ao buscar todas as respostas de email: {str(e)}")
        return jsonify({'error': 'Erro interno do servidor'}), 500

@email_bp.route('/api/email/responses/<int:response_id>', methods=['DELETE'])
def delete_email_response(response_id):
    """
    Elimina uma resposta de email
    """
    try:
        response = EmailResponse.query.get(response_id)
        if not response:
            return jsonify({'error': 'Resposta de email não encontrada'}), 404
        
        db.session.delete(response)
        db.session.commit()
        
        return jsonify({'message': 'Resposta de email eliminada com sucesso'}), 200
        
    except Exception as e:
        logging.error(f"Erro ao eliminar resposta de email: {str(e)}")
        return jsonify({'error': 'Erro interno do servidor'}), 500 