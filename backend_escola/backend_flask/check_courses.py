#!/usr/bin/env python3
"""
Script para verificar e criar cursos de exemplo no banco de dados
"""

import os
import sys

# Adicionar o diretório src ao path
sys.path.insert(0, os.path.dirname(__file__))

from flask import Flask
from src.database import db
from src.models.curso import Curso

def create_app():
    """Criar aplicação Flask"""
    app = Flask(__name__)
    
    # Configuração do banco de dados
    app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'src', 'database', 'app.db')}"
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    
    return app

def check_and_create_courses():
    """Verificar e criar cursos de exemplo"""
    app = create_app()
    
    with app.app_context():
        try:
            # Verificar cursos existentes
            existing_courses = Curso.query.all()
            print(f"📚 Cursos existentes: {len(existing_courses)}")
            
            for course in existing_courses:
                print(f"  - {course.nome} ({course.area}) - Status: {course.status}")
            
            # Se não houver cursos, criar alguns de exemplo
            if not existing_courses:
                print("\n🔄 Criando cursos de exemplo...")
                
                sample_courses = [
                    {
                        'nome': 'Ensino Geral',
                        'descricao': 'Ensino Geral do 7º ao 9º ano, preparando os alunos para o ensino secundário.',
                        'area': 'Geral',
                        'duracao': '3 anos',
                        'status': 'ativo'
                    },
                    {
                        'nome': 'Técnico de Informática',
                        'descricao': 'Formação técnica em informática com foco em programação, redes e sistemas.',
                        'area': 'Técnico',
                        'duracao': '3 anos',
                        'status': 'ativo'
                    },
                    {
                        'nome': 'Técnico de Construção Civil',
                        'descricao': 'Formação técnica em construção civil e gestão de obras.',
                        'area': 'Técnico',
                        'duracao': '3 anos',
                        'status': 'ativo'
                    },
                    {
                        'nome': 'Técnico de Administração',
                        'descricao': 'Formação técnica em administração e gestão empresarial.',
                        'area': 'Técnico',
                        'duracao': '3 anos',
                        'status': 'ativo'
                    },
                    {
                        'nome': 'Técnico de Saúde Pública',
                        'descricao': 'Formação técnica em saúde pública e promoção da saúde.',
                        'area': 'Técnico',
                        'duracao': '3 anos',
                        'status': 'ativo'
                    }
                ]
                
                for course_data in sample_courses:
                    course = Curso(**course_data)
                    db.session.add(course)
                    print(f"  ✅ Criado: {course_data['nome']}")
                
                db.session.commit()
                print("\n🎉 Cursos de exemplo criados com sucesso!")
                
                # Verificar novamente
                updated_courses = Curso.query.all()
                print(f"\n📊 Total de cursos: {len(updated_courses)}")
                for course in updated_courses:
                    print(f"  - {course.nome} ({course.area}) - Status: {course.status}")
            else:
                print("\n✅ Cursos já existem no banco de dados!")
                
        except Exception as e:
            print(f"❌ Erro: {e}")
            db.session.rollback()

if __name__ == '__main__':
    check_and_create_courses() 