#!/usr/bin/env python3
"""
Script para resetar o banco de dados e corrigir problemas de relacionamento
"""

import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from src.main import app, db
from src.models.usuario import Usuario
from src.models.noticia import Noticia
from src.models.evento import Evento
from src.models.curso import Curso

def reset_database():
    """Reseta o banco de dados e cria dados de exemplo"""
    
    with app.app_context():
        print("🗄️ Resetando banco de dados...")
        
        # Remove todas as tabelas
        db.drop_all()
        print("✅ Tabelas removidas")
        
        # Cria todas as tabelas novamente
        db.create_all()
        print("✅ Tabelas criadas")
        
        # Cria usuário admin
        admin = Usuario(
            nome='Administrador',
            email='admin@universidade.com',
            cargo='administrador'
        )
        admin.set_password('admin123')
        db.session.add(admin)
        
        # Cria usuário coordenador
        coordenador = Usuario(
            nome='João Silva',
            email='joao.silva@universidade.com',
            cargo='coordenador'
        )
        coordenador.set_password('coordenador123')
        db.session.add(coordenador)
        
        db.session.commit()
        print("✅ Usuários criados")
        
        # Cria cursos de exemplo
        cursos = [
            {
                'nome': 'Informática',
                'descricao': 'Curso técnico em informática com foco em desenvolvimento de software',
                'area': 'Tecnologia',
                'duracao': '3 anos',
                'coordenador_id': coordenador.id,
                'status': 'ativo'
            },
            {
                'nome': 'Construção Civil',
                'descricao': 'Formação técnica em construção civil e gestão de obras',
                'area': 'Engenharia',
                'duracao': '3 anos',
                'coordenador_id': coordenador.id,
                'status': 'ativo'
            },
            {
                'nome': 'Administração',
                'descricao': 'Gestão empresarial e administração de negócios',
                'area': 'Gestão',
                'duracao': '3 anos',
                'coordenador_id': coordenador.id,
                'status': 'ativo'
            }
        ]
        
        for curso_data in cursos:
            curso = Curso(**curso_data)
            db.session.add(curso)
        
        db.session.commit()
        print("✅ Cursos criados")
        
        # Cria notícias de exemplo
        noticias = [
            {
                'titulo': 'Inscrições Abertas para 2024',
                'conteudo': 'As inscrições para o ano letivo de 2024 estão abertas. Não perca esta oportunidade!',
                'autor_id': admin.id,
                'status': 'publicado'
            },
            {
                'titulo': 'Novo Laboratório de Informática',
                'conteudo': 'Inauguramos um novo laboratório de informática com equipamentos de última geração.',
                'autor_id': admin.id,
                'status': 'publicado'
            }
        ]
        
        for noticia_data in noticias:
            noticia = Noticia(**noticia_data)
            db.session.add(noticia)
        
        db.session.commit()
        print("✅ Notícias criadas")
        
        # Cria eventos de exemplo
        from datetime import datetime, timedelta
        
        eventos = [
            {
                'titulo': 'Feira de Profissões',
                'descricao': 'Venha conhecer as oportunidades de carreira em nossa feira anual',
                'data_inicio': datetime.now() + timedelta(days=30),
                'data_fim': datetime.now() + timedelta(days=30, hours=8),
                'local': 'Auditório Principal',
                'organizador_id': admin.id,
                'status': 'agendado'
            },
            {
                'titulo': 'Workshop de Programação',
                'descricao': 'Workshop prático de programação para iniciantes',
                'data_inicio': datetime.now() + timedelta(days=7),
                'data_fim': datetime.now() + timedelta(days=7, hours=4),
                'local': 'Laboratório de Informática',
                'organizador_id': coordenador.id,
                'status': 'agendado'
            }
        ]
        
        for evento_data in eventos:
            evento = Evento(**evento_data)
            db.session.add(evento)
        
        db.session.commit()
        print("✅ Eventos criados")
        
        print("\n🎉 Banco de dados resetado com sucesso!")
        print("📊 Dados criados:")
        print(f"   👥 Usuários: {Usuario.query.count()}")
        print(f"   📚 Cursos: {Curso.query.count()}")
        print(f"   📰 Notícias: {Noticia.query.count()}")
        print(f"   📅 Eventos: {Evento.query.count()}")

if __name__ == "__main__":
    reset_database() 