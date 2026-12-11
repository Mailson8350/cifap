#!/usr/bin/env python3
"""
Script para inicializar informações institucionais padrão
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))

from src.main import app
from src.database import db
from src.models.institutional_info import InstitutionalInfo
import json

def init_institutional_info():
    """Inicializar informações institucionais padrão"""
    with app.app_context():
        try:
            # Verificar se já existem informações
            existing_info = InstitutionalInfo.query.first()
            
            if existing_info:
                print("✅ Informações institucionais já existem no banco de dados")
                print(f"   Instituição: {existing_info.institution_name}")
                print(f"   Email: {existing_info.contact_email}")
                return
            
            # Criar informações padrão
            print("🔄 Criando informações institucionais padrão...")
            
            info = InstitutionalInfo()
            
            # Informações básicas
            info.institution_name = "Liceu Politécnico SOS"
            info.institution_acronym = "SOS"
            info.institution_subtitle = "Sistema de Orientação e Suporte"
            info.description = "Instituição de ensino técnico de qualidade"
            info.history = "Fundada com o objetivo de formar técnicos competentes para o mercado de trabalho, o Liceu Politécnico SOS tem uma longa tradição de excelência na educação técnica."
            info.mission = "Formar jovens para o futuro através da educação técnica de qualidade, preparando-os para os desafios do mercado de trabalho."
            info.vision = "Ser referência na educação técnica, reconhecida pela excelência no ensino e pela formação de profissionais competentes."
            info.values = json.dumps([
                "Excelência",
                "Inovação", 
                "Ética",
                "Responsabilidade Social",
                "Compromisso com o aluno",
                "Qualidade"
            ])
            
            # Informações de contacto
            info.contact_email = "info@instituto.edu.gw"
            info.contact_phone = "+245 123 456 789"
            info.contact_address = "Rua Principal, Bairro Central, Bissau, Guiné-Bissau"
            info.contact_city = "Bissau"
            info.contact_country = "Guiné-Bissau"
            info.contact_working_hours = "Seg-Sex: 8h-17h"
            
            # Emails específicos
            info.admissions_email = "admissoes@instituto.edu.gw"
            info.admin_email = "admin@instituto.edu.gw"
            
            # Redes sociais
            info.facebook_url = "https://facebook.com/liceupolitesos"
            info.instagram_url = "https://instagram.com/liceupolitesos"
            info.twitter_url = "https://twitter.com/liceupolitesos"
            info.linkedin_url = "https://linkedin.com/company/liceupolitesos"
            
            # Estatísticas
            info.total_students = "800+"
            info.total_teachers = "45+"
            info.total_courses = "4+"
            info.approval_rate = "98%"
            
            # Configurações do site
            info.site_title = "Liceu Politécnico SOS"
            info.site_description = "Instituição de ensino técnico de qualidade"
            info.site_keywords = "ensino técnico, educação, cursos técnicos, Guiné-Bissau"
            
            # Salvar no banco
            db.session.add(info)
            db.session.commit()
            
            print("✅ Informações institucionais criadas com sucesso!")
            print(f"   Instituição: {info.institution_name}")
            print(f"   Email: {info.contact_email}")
            print(f"   Telefone: {info.contact_phone}")
            print(f"   Endereço: {info.contact_address}")
            
        except Exception as e:
            print(f"❌ Erro ao criar informações institucionais: {e}")
            db.session.rollback()

def show_current_info():
    """Mostrar informações atuais"""
    with app.app_context():
        try:
            info = InstitutionalInfo.query.first()
            
            if info:
                print("\n📋 Informações Institucionais Atuais:")
                print("=" * 50)
                print(f"Nome: {info.institution_name}")
                print(f"Sigla: {info.institution_acronym}")
                print(f"Subtítulo: {info.institution_subtitle}")
                print(f"Email: {info.contact_email}")
                print(f"Telefone: {info.contact_phone}")
                print(f"Endereço: {info.contact_address}")
                print(f"Cidade: {info.contact_city}")
                print(f"País: {info.contact_country}")
                print(f"Horário: {info.contact_working_hours}")
                print(f"Alunos: {info.total_students}")
                print(f"Professores: {info.total_teachers}")
                print(f"Cursos: {info.total_courses}")
                print(f"Taxa de Aprovação: {info.approval_rate}")
                
                # Valores
                values = json.loads(info.values) if info.values else []
                print(f"Valores: {', '.join(values)}")
                
                # Redes sociais
                print(f"Facebook: {info.facebook_url}")
                print(f"Instagram: {info.instagram_url}")
                print(f"Twitter: {info.twitter_url}")
                print(f"LinkedIn: {info.linkedin_url}")
                
            else:
                print("❌ Nenhuma informação institucional encontrada")
                
        except Exception as e:
            print(f"❌ Erro ao buscar informações: {e}")

if __name__ == "__main__":
    print("🚀 Inicializando Informações Institucionais")
    print("=" * 50)
    
    # Criar informações padrão
    init_institutional_info()
    
    # Mostrar informações atuais
    show_current_info()
    
    print("\n✅ Processo concluído!") 