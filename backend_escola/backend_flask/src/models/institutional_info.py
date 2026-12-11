#!/usr/bin/env python3
"""
Modelo para informações institucionais
"""
from src.database import db
from datetime import datetime

class InstitutionalInfo(db.Model):
    """Modelo para informações institucionais configuráveis"""
    __tablename__ = 'institutional_info'
    
    id = db.Column(db.Integer, primary_key=True)
    
    # Informações básicas da instituição
    institution_name = db.Column(db.String(255), nullable=False, default='Liceu Politécnico SOS')
    institution_acronym = db.Column(db.String(50), nullable=False, default='SOS')
    institution_subtitle = db.Column(db.String(255), nullable=False, default='Sistema de Orientação e Suporte')
    
    # Descrições
    description = db.Column(db.Text, nullable=True)
    history = db.Column(db.Text, nullable=True)
    mission = db.Column(db.Text, nullable=True)
    vision = db.Column(db.Text, nullable=True)
    
    # Valores institucionais (JSON string)
    values = db.Column(db.Text, nullable=True, default='["Excelência", "Inovação", "Ética", "Responsabilidade Social", "Compromisso com o aluno", "Qualidade"]')
    
    # Informações de contacto
    contact_email = db.Column(db.String(255), nullable=False, default='info@instituto.edu.gw')
    contact_phone = db.Column(db.String(50), nullable=False, default='+245 123 456 789')
    contact_address = db.Column(db.Text, nullable=False, default='Rua Principal, Bairro Central, Bissau, Guiné-Bissau')
    contact_city = db.Column(db.String(100), nullable=False, default='Bissau')
    contact_country = db.Column(db.String(100), nullable=False, default='Guiné-Bissau')
    contact_working_hours = db.Column(db.String(100), nullable=False, default='Seg-Sex: 8h-17h')
    
    # Emails específicos
    admissions_email = db.Column(db.String(255), nullable=True, default='admissoes@instituto.edu.gw')
    admin_email = db.Column(db.String(255), nullable=True, default='admin@instituto.edu.gw')
    
    # Redes sociais
    facebook_url = db.Column(db.String(255), nullable=True)
    instagram_url = db.Column(db.String(255), nullable=True)
    twitter_url = db.Column(db.String(255), nullable=True)
    linkedin_url = db.Column(db.String(255), nullable=True)
    
    # Estatísticas da instituição
    total_students = db.Column(db.String(50), nullable=True, default='800+')
    total_teachers = db.Column(db.String(50), nullable=True, default='45+')
    total_courses = db.Column(db.String(50), nullable=True, default='4+')
    approval_rate = db.Column(db.String(50), nullable=True, default='98%')
    
    # Configurações do site
    site_title = db.Column(db.String(255), nullable=True, default='Liceu Politécnico SOS')
    site_description = db.Column(db.Text, nullable=True)
    site_keywords = db.Column(db.Text, nullable=True)

    # Equipa de apoio (JSON string)
    support_contacts = db.Column(db.Text, nullable=True)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Converter para dicionário"""
        import json
        
        return {
            'id': self.id,
            'institution_name': self.institution_name,
            'institution_acronym': self.institution_acronym,
            'institution_subtitle': self.institution_subtitle,
            'description': self.description,
            'history': self.history,
            'mission': self.mission,
            'vision': self.vision,
            'values': json.loads(self.values) if self.values else [],
            'contact': {
                'email': self.contact_email,
                'phone': self.contact_phone,
                'address': self.contact_address,
                'city': self.contact_city,
                'country': self.contact_country,
                'working_hours': self.contact_working_hours
            },
            'emails': {
                'contact': self.contact_email,
                'admissions': self.admissions_email,
                'admin': self.admin_email
            },
            'social_media': {
                'facebook': self.facebook_url,
                'instagram': self.instagram_url,
                'twitter': self.twitter_url,
                'linkedin': self.linkedin_url
            },
            'statistics': {
                'total_students': self.total_students,
                'total_teachers': self.total_teachers,
                'total_courses': self.total_courses,
                'approval_rate': self.approval_rate
            },
            'site_config': {
                'title': self.site_title,
                'description': self.site_description,
                'keywords': self.site_keywords
            },
            'support_contacts': json.loads(self.support_contacts) if self.support_contacts else [],
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
    
    @classmethod
    def get_default_info(cls):
        """Retornar informações padrão se não existir no banco"""
        return {
            'institution_name': 'Liceu Politécnico SOS',
            'institution_acronym': 'SOS',
            'institution_subtitle': 'Sistema de Orientação e Suporte',
            'description': 'Instituição de ensino técnico de qualidade',
            'history': 'Fundada com o objetivo de formar técnicos competentes para o mercado de trabalho, o Liceu Politécnico SOS tem uma longa tradição de excelência na educação técnica.',
            'mission': 'Formar jovens para o futuro através da educação técnica de qualidade, preparando-os para os desafios do mercado de trabalho.',
            'vision': 'Ser referência na educação técnica, reconhecida pela excelência no ensino e pela formação de profissionais competentes.',
            'values': ['Excelência', 'Inovação', 'Ética', 'Responsabilidade Social', 'Compromisso com o aluno', 'Qualidade'],
            'contact': {
                'email': 'info@instituto.edu.gw',
                'phone': '+245 123 456 789',
                'address': 'Rua Principal, Bairro Central, Bissau, Guiné-Bissau',
                'city': 'Bissau',
                'country': 'Guiné-Bissau',
                'working_hours': 'Seg-Sex: 8h-17h'
            },
            'emails': {
                'contact': 'info@instituto.edu.gw',
                'admissions': 'admissoes@instituto.edu.gw',
                'admin': 'admin@instituto.edu.gw'
            },
            'social_media': {
                'facebook': 'https://facebook.com/liceupolitesos',
                'instagram': 'https://instagram.com/liceupolitesos',
                'twitter': 'https://twitter.com/liceupolitesos',
                'linkedin': 'https://linkedin.com/company/liceupolitesos'
            },
            'statistics': {
                'total_students': '800+',
                'total_teachers': '45+',
                'total_courses': '4+',
                'approval_rate': '98%'
            },
            'site_config': {
                'title': 'Liceu Politécnico SOS',
                'description': 'Instituição de ensino técnico de qualidade',
                'keywords': 'ensino técnico, educação, cursos técnicos, Guiné-Bissau'
            },
            'support_contacts': [
                {
                    'name': 'Maria Fernandes',
                    'role': 'Coordenadora Pedagógica',
                    'email': 'pedagogia@instituto.edu.gw',
                    'phone': '+245 912 345 678',
                    'availability': 'Seg-Sex, 09h-16h'
                },
                {
                    'name': 'João Lopes',
                    'role': 'Diretor de Turma (Cursos Técnicos)',
                    'email': 'dlopes@instituto.edu.gw',
                    'phone': '+245 934 567 890',
                    'availability': 'Seg-Sex, 10h-17h'
                },
                {
                    'name': 'Ana Gomes',
                    'role': 'Serviço de Apoio ao Aluno',
                    'email': 'apoio.aluno@instituto.edu.gw',
                    'phone': '+245 955 432 100',
                    'availability': 'Seg-Sex, 08h-17h'
                }
            ]
        } 