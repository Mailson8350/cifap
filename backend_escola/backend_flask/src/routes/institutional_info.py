#!/usr/bin/env python3
"""
Rotas para informações institucionais
"""
from flask import Blueprint, request, jsonify
from src.database import db
from src.models.institutional_info import InstitutionalInfo
import json

institutional_info_bp = Blueprint('institutional_info', __name__)

@institutional_info_bp.route('/institutional-info', methods=['GET'])
def get_institutional_info():
    """Obter informações institucionais"""
    try:
        # Buscar informações do banco de dados
        info = InstitutionalInfo.query.first()
        
        if info:
            return jsonify(info.to_dict()), 200
        else:
            # Retornar informações padrão se não existir
            return jsonify(InstitutionalInfo.get_default_info()), 200
            
    except Exception as e:
        return jsonify({
            'error': 'Erro ao buscar informações institucionais',
            'message': str(e)
        }), 500

@institutional_info_bp.route('/institutional-info', methods=['POST'])
def create_institutional_info():
    """Criar informações institucionais"""
    try:
        data = request.get_json()
        
        # Verificar se já existe
        existing_info = InstitutionalInfo.query.first()
        if existing_info:
            return jsonify({
                'error': 'Informações institucionais já existem',
                'message': 'Use PUT para atualizar as informações existentes'
            }), 400
        
        # Criar nova instância
        info = InstitutionalInfo()
        
        # Atualizar campos básicos
        info.institution_name = data.get('institution_name', 'Liceu Politécnico SOS')
        info.institution_acronym = data.get('institution_acronym', 'SOS')
        info.institution_subtitle = data.get('institution_subtitle', 'Sistema de Orientação e Suporte')
        info.description = data.get('description')
        info.history = data.get('history')
        info.mission = data.get('mission')
        info.vision = data.get('vision')
        
        # Valores (converter lista para JSON)
        values = data.get('values', [])
        info.values = json.dumps(values) if values else '[]'
        
        # Informações de contacto
        contact = data.get('contact', {})
        info.contact_email = contact.get('email', 'info@instituto.edu.gw')
        info.contact_phone = contact.get('phone', '+245 123 456 789')
        info.contact_address = contact.get('address', 'Rua Principal, Bairro Central, Bissau, Guiné-Bissau')
        info.contact_city = contact.get('city', 'Bissau')
        info.contact_country = contact.get('country', 'Guiné-Bissau')
        info.contact_working_hours = contact.get('working_hours', 'Seg-Sex: 8h-17h')
        
        # Emails específicos
        emails = data.get('emails', {})
        info.admissions_email = emails.get('admissions')
        info.admin_email = emails.get('admin')
        
        # Redes sociais
        social_media = data.get('social_media', {})
        info.facebook_url = social_media.get('facebook')
        info.instagram_url = social_media.get('instagram')
        info.twitter_url = social_media.get('twitter')
        info.linkedin_url = social_media.get('linkedin')
        
        # Estatísticas
        statistics = data.get('statistics', {})
        info.total_students = statistics.get('total_students', '800+')
        info.total_teachers = statistics.get('total_teachers', '45+')
        info.total_courses = statistics.get('total_courses', '4+')
        info.approval_rate = statistics.get('approval_rate', '98%')
        
        # Configurações do site
        site_config = data.get('site_config', {})
        info.site_title = site_config.get('title', 'Liceu Politécnico SOS')
        info.site_description = site_config.get('description')
        info.site_keywords = site_config.get('keywords')
        # Equipa de apoio
        support_contacts = data.get('support_contacts')
        info.support_contacts = json.dumps(support_contacts) if support_contacts else None

        # Salvar no banco
        db.session.add(info)
        db.session.commit()
        
        return jsonify({
            'message': 'Informações institucionais criadas com sucesso',
            'data': info.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': 'Erro ao criar informações institucionais',
            'message': str(e)
        }), 500

@institutional_info_bp.route('/institutional-info', methods=['PUT'])
def update_institutional_info():
    """Atualizar informações institucionais (cria se não existir)"""
    try:
        data = request.get_json()
        
        # Buscar informações existentes
        info = InstitutionalInfo.query.first()
        
        # Se não existir, criar com valores padrão
        if not info:
            default_info = InstitutionalInfo.get_default_info()
            info = InstitutionalInfo()
            info.institution_name = default_info['institution_name']
            info.institution_acronym = default_info['institution_acronym']
            info.institution_subtitle = default_info['institution_subtitle']
            info.description = default_info.get('description')
            info.history = default_info.get('history')
            info.mission = default_info.get('mission')
            info.vision = default_info.get('vision')
            info.values = json.dumps(default_info.get('values', []))
            
            # Contacto
            contact = default_info.get('contact', {})
            info.contact_email = contact.get('email', 'info@instituto.edu.gw')
            info.contact_phone = contact.get('phone', '+245 123 456 789')
            info.contact_address = contact.get('address', 'Rua Principal, Bairro Central, Bissau, Guiné-Bissau')
            info.contact_city = contact.get('city', 'Bissau')
            info.contact_country = contact.get('country', 'Guiné-Bissau')
            info.contact_working_hours = contact.get('working_hours', 'Seg-Sex: 8h-17h')
            
            # Emails
            emails = default_info.get('emails', {})
            info.admissions_email = emails.get('admissions')
            info.admin_email = emails.get('admin')
            
            # Redes sociais
            social_media = default_info.get('social_media', {})
            info.facebook_url = social_media.get('facebook')
            info.instagram_url = social_media.get('instagram')
            info.twitter_url = social_media.get('twitter')
            info.linkedin_url = social_media.get('linkedin')
            
            # Estatísticas
            statistics = default_info.get('statistics', {})
            info.total_students = statistics.get('total_students', '800+')
            info.total_teachers = statistics.get('total_teachers', '45+')
            info.total_courses = statistics.get('total_courses', '4+')
            info.approval_rate = statistics.get('approval_rate', '98%')
            
            # Site config
            site_config = default_info.get('site_config', {})
            info.site_title = site_config.get('title', 'Liceu Politécnico SOS')
            info.site_description = site_config.get('description')
            info.site_keywords = site_config.get('keywords')
            info.support_contacts = json.dumps(default_info.get('support_contacts', []))
            
            db.session.add(info)
            db.session.flush()  # Para obter o ID
        
        # Atualizar campos básicos
        if 'institution_name' in data:
            info.institution_name = data['institution_name']
        if 'institution_acronym' in data:
            info.institution_acronym = data['institution_acronym']
        if 'institution_subtitle' in data:
            info.institution_subtitle = data['institution_subtitle']
        if 'description' in data:
            info.description = data['description']
        if 'history' in data:
            info.history = data['history']
        if 'mission' in data:
            info.mission = data['mission']
        if 'vision' in data:
            info.vision = data['vision']
        
        # Valores
        if 'values' in data:
            values = data['values']
            info.values = json.dumps(values) if values else '[]'
        
        # Informações de contacto
        if 'contact' in data:
            contact = data['contact']
            if 'email' in contact:
                info.contact_email = contact['email']
            if 'phone' in contact:
                info.contact_phone = contact['phone']
            if 'address' in contact:
                info.contact_address = contact['address']
            if 'city' in contact:
                info.contact_city = contact['city']
            if 'country' in contact:
                info.contact_country = contact['country']
            if 'working_hours' in contact:
                info.contact_working_hours = contact['working_hours']
        
        # Emails específicos
        if 'emails' in data:
            emails = data['emails']
            if 'admissions' in emails:
                info.admissions_email = emails['admissions']
            if 'admin' in emails:
                info.admin_email = emails['admin']
        
        # Redes sociais
        if 'social_media' in data:
            social_media = data['social_media']
            if 'facebook' in social_media:
                info.facebook_url = social_media['facebook']
            if 'instagram' in social_media:
                info.instagram_url = social_media['instagram']
            if 'twitter' in social_media:
                info.twitter_url = social_media['twitter']
            if 'linkedin' in social_media:
                info.linkedin_url = social_media['linkedin']
        
        # Estatísticas
        if 'statistics' in data:
            statistics = data['statistics']
            if 'total_students' in statistics:
                info.total_students = statistics['total_students']
            if 'total_teachers' in statistics:
                info.total_teachers = statistics['total_teachers']
            if 'total_courses' in statistics:
                info.total_courses = statistics['total_courses']
            if 'approval_rate' in statistics:
                info.approval_rate = statistics['approval_rate']
        
        # Configurações do site
        if 'site_config' in data:
            site_config = data['site_config']
            if 'title' in site_config:
                info.site_title = site_config['title']
            if 'description' in site_config:
                info.site_description = site_config['description']
            if 'keywords' in site_config:
                info.site_keywords = site_config['keywords']
        
        # Equipa de apoio
        if 'support_contacts' in data:
            support_contacts = data['support_contacts']
            # Validar que é uma lista
            if support_contacts is not None and not isinstance(support_contacts, list):
                return jsonify({
                    'error': 'support_contacts deve ser uma lista',
                    'message': 'O campo support_contacts deve ser um array de objetos'
                }), 400
            # Validar estrutura dos contatos
            if support_contacts:
                for contact in support_contacts:
                    if not isinstance(contact, dict):
                        return jsonify({
                            'error': 'Cada contato deve ser um objeto',
                            'message': 'Os elementos de support_contacts devem ser objetos'
                        }), 400
                    if 'name' not in contact or 'role' not in contact:
                        return jsonify({
                            'error': 'Campos obrigatórios faltando',
                            'message': 'Cada contato deve ter pelo menos "name" e "role"'
                        }), 400
            info.support_contacts = json.dumps(support_contacts) if support_contacts else None

        # Salvar alterações
        db.session.commit()
        
        return jsonify({
            'message': 'Informações institucionais atualizadas com sucesso',
            'data': info.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': 'Erro ao atualizar informações institucionais',
            'message': str(e)
        }), 500

@institutional_info_bp.route('/institutional-info', methods=['DELETE'])
def delete_institutional_info():
    """Deletar informações institucionais"""
    try:
        info = InstitutionalInfo.query.first()
        
        if not info:
            return jsonify({
                'error': 'Informações institucionais não encontradas'
            }), 404
        
        db.session.delete(info)
        db.session.commit()
        
        return jsonify({
            'message': 'Informações institucionais deletadas com sucesso'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': 'Erro ao deletar informações institucionais',
            'message': str(e)
        }), 500

@institutional_info_bp.route('/institutional-info/reset', methods=['POST'])
def reset_institutional_info():
    """Resetar informações institucionais para valores padrão"""
    try:
        # Deletar informações existentes
        info = InstitutionalInfo.query.first()
        if info:
            db.session.delete(info)
            db.session.commit()
        
        # Criar com valores padrão
        default_info = InstitutionalInfo.get_default_info()
        
        info = InstitutionalInfo()
        info.institution_name = default_info['institution_name']
        info.institution_acronym = default_info['institution_acronym']
        info.institution_subtitle = default_info['institution_subtitle']
        info.description = default_info['description']
        info.history = default_info['history']
        info.mission = default_info['mission']
        info.vision = default_info['vision']
        info.values = json.dumps(default_info['values'])
        
        # Contacto
        contact = default_info['contact']
        info.contact_email = contact['email']
        info.contact_phone = contact['phone']
        info.contact_address = contact['address']
        info.contact_city = contact['city']
        info.contact_country = contact['country']
        info.contact_working_hours = contact['working_hours']
        
        # Emails
        emails = default_info['emails']
        info.admissions_email = emails['admissions']
        info.admin_email = emails['admin']
        
        # Redes sociais
        social_media = default_info['social_media']
        info.facebook_url = social_media['facebook']
        info.instagram_url = social_media['instagram']
        info.twitter_url = social_media['twitter']
        info.linkedin_url = social_media['linkedin']
        
        # Estatísticas
        statistics = default_info['statistics']
        info.total_students = statistics['total_students']
        info.total_teachers = statistics['total_teachers']
        info.total_courses = statistics['total_courses']
        info.approval_rate = statistics['approval_rate']
        
        # Site config
        site_config = default_info['site_config']
        info.site_title = site_config['title']
        info.site_description = site_config['description']
        info.site_keywords = site_config['keywords']
        info.support_contacts = json.dumps(default_info.get('support_contacts', []))

        db.session.add(info)
        db.session.commit()
        
        return jsonify({
            'message': 'Informações institucionais resetadas para valores padrão',
            'data': info.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'error': 'Erro ao resetar informações institucionais',
            'message': str(e)
        }), 500

@institutional_info_bp.route('/institutional-info/public', methods=['GET'])
def get_public_institutional_info():
    """Obter informações institucionais públicas (sem dados sensíveis)"""
    try:
        info = InstitutionalInfo.query.first()
        
        if info:
            data = info.to_dict()
            # Remover dados sensíveis
            if 'emails' in data:
                del data['emails']['admin']  # Remover email de admin
            return jsonify(data), 200
        else:
            # Retornar informações padrão sem dados sensíveis
            default_info = InstitutionalInfo.get_default_info()
            if 'emails' in default_info:
                del default_info['emails']['admin']
            return jsonify(default_info), 200
            
    except Exception as e:
        return jsonify({
            'error': 'Erro ao buscar informações institucionais públicas',
            'message': str(e)
        }), 500 