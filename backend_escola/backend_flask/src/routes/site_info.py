#!/usr/bin/env python3
"""
Rotas para informações do site
"""
from flask import Blueprint, jsonify
from src.database import db

site_info_bp = Blueprint('site_info', __name__)

@site_info_bp.route('/site-info', methods=['GET'])
def get_site_info():
    """Retornar informações básicas do site"""
    try:
        site_info = {
            'name': 'Liceu Politécnico SOS',
            'description': 'Instituição de ensino técnico de qualidade',
            'history': 'Fundada com o objetivo de formar técnicos competentes para o mercado de trabalho, o Liceu Politécnico SOS tem uma longa tradição de excelência na educação técnica.',
            'mission': 'Formar jovens para o futuro através da educação técnica de qualidade, preparando-os para os desafios do mercado de trabalho.',
            'vision': 'Ser referência na educação técnica, reconhecida pela excelência no ensino e pela formação de profissionais competentes.',
            'values': [
                'Excelência',
                'Inovação', 
                'Ética',
                'Responsabilidade Social',
                'Compromisso com o aluno',
                'Qualidade'
            ],
            'contact': {
                'email': 'info@instituto.edu.gw',
                'phone': '+245 123 456 789',
                'address': 'Rua da Universidade, 123, Bissau, Guiné-Bissau'
            },
            'social_media': {
                'facebook': 'https://facebook.com/liceupolitesos',
                'instagram': 'https://instagram.com/liceupolitesos',
                'linkedin': 'https://linkedin.com/company/liceupolitesos'
            }
        }
        
        return jsonify(site_info), 200
        
    except Exception as e:
        return jsonify({'error': 'Erro ao buscar informações do site', 'message': str(e)}), 500 