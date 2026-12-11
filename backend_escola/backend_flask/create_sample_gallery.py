#!/usr/bin/env python3
"""
Script para criar dados de exemplo na galeria
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from src.database import db
from src.models.galeria import Galeria
from src.main import app

def create_sample_gallery_data():
    """Cria dados de exemplo para a galeria"""
    
    with app.app_context():
        # Verificar se já existem dados
        existing_items = Galeria.query.count()
        if existing_items > 0:
            print(f"Já existem {existing_items} itens na galeria. Pulando criação de dados de exemplo.")
            return
        
        # Dados de exemplo
        sample_items = [
            {
                'titulo': 'Cerimónia de Abertura do Ano Lectivo',
                'descricao': 'Momento especial da cerimónia de abertura do ano lectivo 2024, com a presença de alunos, professores e direcção.',
                'imagem_url': 'https://images.unsplash.com/photo-1523050854058-8df90110c9e1?w=800&h=600&fit=crop',
                'categoria': 'Eventos',
                'publicado': True
            },
            {
                'titulo': 'Laboratório de Informática',
                'descricao': 'Nossas instalações modernas de informática equipadas com computadores de última geração para práticas de programação.',
                'imagem_url': 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop',
                'categoria': 'Infraestrutura',
                'publicado': True
            },
            {
                'titulo': 'Aula Prática de Mecânica',
                'descricao': 'Alunos realizando exercícios práticos no laboratório de mecânica automóvel.',
                'imagem_url': 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&h=600&fit=crop',
                'categoria': 'Aulas',
                'publicado': True
            },
            {
                'titulo': 'Biblioteca Central',
                'descricao': 'Espaço de estudo e pesquisa com vasta coleção de livros técnicos e literários.',
                'imagem_url': 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&h=600&fit=crop',
                'categoria': 'Infraestrutura',
                'publicado': True
            },
            {
                'titulo': 'Feira de Ciências 2024',
                'descricao': 'Apresentação de projetos inovadores na feira anual de ciências e tecnologia.',
                'imagem_url': 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&h=600&fit=crop',
                'categoria': 'Eventos',
                'publicado': True
            },
            {
                'titulo': 'Aula de Electrónica',
                'descricao': 'Estudantes aprendendo circuitos electrónicos básicos e avançados.',
                'imagem_url': 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=800&h=600&fit=crop',
                'categoria': 'Aulas',
                'publicado': True
            },
            {
                'titulo': 'Auditório Principal',
                'descricao': 'Espaço para eventos, palestras e apresentações com capacidade para 200 pessoas.',
                'imagem_url': 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&h=600&fit=crop',
                'categoria': 'Infraestrutura',
                'publicado': True
            },
            {
                'titulo': 'Dia do Estudante',
                'descricao': 'Celebração do dia do estudante com actividades culturais e desportivas.',
                'imagem_url': 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&h=600&fit=crop',
                'categoria': 'Eventos',
                'publicado': True
            },
            {
                'titulo': 'Laboratório de Química',
                'descricao': 'Instalações para experiências químicas com equipamentos de segurança.',
                'imagem_url': 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=600&fit=crop',
                'categoria': 'Infraestrutura',
                'publicado': True
            },
            {
                'titulo': 'Aula de Desenho Técnico',
                'descricao': 'Estudantes desenvolvendo habilidades de desenho técnico e projecto.',
                'imagem_url': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop',
                'categoria': 'Aulas',
                'publicado': True
            },
            {
                'titulo': 'Workshop de Robótica',
                'descricao': 'Oficina prática sobre programação e montagem de robots educativos.',
                'imagem_url': 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=600&fit=crop',
                'categoria': 'Eventos',
                'publicado': True
            },
            {
                'titulo': 'Cantina Escolar',
                'descricao': 'Espaço de refeição com menu variado e nutritivo para os estudantes.',
                'imagem_url': 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&h=600&fit=crop',
                'categoria': 'Infraestrutura',
                'publicado': True
            }
        ]
        
        try:
            # Inserir dados
            for item_data in sample_items:
                item = Galeria(**item_data)
                db.session.add(item)
            
            db.session.commit()
            print(f"✅ Criados {len(sample_items)} itens de exemplo na galeria com sucesso!")
            
            # Mostrar estatísticas
            total_items = Galeria.query.count()
            published_items = Galeria.query.filter_by(publicado=True).count()
            categories = db.session.query(Galeria.categoria).distinct().count()
            
            print(f"\n📊 Estatísticas da Galeria:")
            print(f"   • Total de itens: {total_items}")
            print(f"   • Itens publicados: {published_items}")
            print(f"   • Categorias: {categories}")
            
        except Exception as e:
            db.session.rollback()
            print(f"❌ Erro ao criar dados de exemplo: {e}")
            raise

if __name__ == '__main__':
    print("🖼️  Criando dados de exemplo para a galeria...")
    create_sample_gallery_data()
    print("✅ Processo concluído!") 