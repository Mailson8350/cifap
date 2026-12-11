#!/usr/bin/env python3
"""
Script para gerar 100 candidaturas de teste no banco de dados
"""
import os
import sys
import random
from datetime import datetime, timedelta
from faker import Faker
from flask import Flask
from src.database import db
from src.models.candidatura import Candidatura
from src.models.curso import Curso
from src.models.documento import Documento

sys.path.insert(0, os.path.dirname(__file__))

# Configurar Faker para português
fake = Faker(['pt_BR'])

def create_app():
    """Criar aplicação Flask"""
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'src', 'database', 'app.db')}"
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    return app

def generate_cpf():
    """Gera um CPF válido"""
    # Gera 9 dígitos aleatórios
    cpf = [random.randint(0, 9) for _ in range(9)]
    
    # Calcula o primeiro dígito verificador
    soma = sum(cpf[i] * (10 - i) for i in range(9))
    resto = soma % 11
    if resto < 2:
        cpf.append(0)
    else:
        cpf.append(11 - resto)
    
    # Calcula o segundo dígito verificador
    soma = sum(cpf[i] * (11 - i) for i in range(10))
    resto = soma % 11
    if resto < 2:
        cpf.append(0)
    else:
        cpf.append(11 - resto)
    
    # Formata o CPF
    return f"{''.join(map(str, cpf[:3]))}.{''.join(map(str, cpf[3:6]))}.{''.join(map(str, cpf[6:9]))}-{''.join(map(str, cpf[9:]))}"

def generate_test_candidaturas():
    """Gerar 100 candidaturas de teste"""
    app = create_app()
    
    with app.app_context():
        try:
            # Verificar se já existem candidaturas
            existing_count = Candidatura.query.count()
            print(f"📊 Candidaturas existentes: {existing_count}")
            
            if existing_count > 0:
                response = input("⚠️  Já existem candidaturas no banco. Deseja continuar? (s/N): ")
                if response.lower() != 's':
                    print("❌ Operação cancelada pelo usuário")
                    return
            
            # Buscar cursos disponíveis
            cursos = Curso.query.filter_by(status='ativo').all()
            if not cursos:
                print("❌ Nenhum curso ativo encontrado. Crie cursos primeiro.")
                return
            
            print(f"📚 Cursos disponíveis: {len(cursos)}")
            for curso in cursos:
                print(f"   - {curso.nome}")
            
            # Status possíveis
            status_options = ['pendente', 'em_analise', 'aprovada', 'rejeitada']
            status_weights = [0.4, 0.3, 0.2, 0.1]  # Mais pendentes, menos rejeitadas
            
            # Gerar 100 candidaturas
            candidaturas_criadas = 0
            start_date = datetime.now() - timedelta(days=365)  # Último ano
            
            print(f"\n🚀 Iniciando geração de 100 candidaturas...")
            
            for i in range(100):
                # Gerar dados aleatórios
                nome = fake.name()
                email = fake.email()
                telefone = fake.phone_number()
                cpf = generate_cpf()
                curso = random.choice(cursos)
                status = random.choices(status_options, weights=status_weights)[0]
                
                # Data aleatória nos últimos 365 dias
                data_candidatura = start_date + timedelta(
                    days=random.randint(0, 365),
                    hours=random.randint(0, 23),
                    minutes=random.randint(0, 59)
                )
                
                # Observações aleatórias
                observacoes_options = [
                    "Candidato interessado no curso",
                    "Boa formação acadêmica",
                    "Experiência profissional relevante",
                    "Motivado para aprender",
                    "Perfil adequado para o curso",
                    "Recomendado por professor",
                    "Participou de eventos da instituição",
                    "Demonstrou interesse durante visita",
                    "Formação técnica compatível",
                    "Objetivos alinhados com o curso",
                    None  # Sem observações
                ]
                observacoes = random.choice(observacoes_options)
                
                # Criar candidatura
                candidatura = Candidatura(
                    nome_candidato=nome,
                    email=email,
                    telefone=telefone,
                    curso_id=curso.id,
                    documento_cpf=cpf,
                    status=status,
                    data_candidatura=data_candidatura,
                    observacoes=observacoes
                )
                
                try:
                    db.session.add(candidatura)
                    candidaturas_criadas += 1
                    
                    if (i + 1) % 10 == 0:
                        print(f"   ✅ Criadas {i + 1}/100 candidaturas")
                        
                except Exception as e:
                    print(f"   ❌ Erro ao criar candidatura {i + 1}: {e}")
                    db.session.rollback()
                    continue
            
            # Commit das alterações
            db.session.commit()
            
            print(f"\n🎉 Sucesso! {candidaturas_criadas} candidaturas criadas")
            
            # Estatísticas finais
            total_candidaturas = Candidatura.query.count()
            print(f"\n📊 Estatísticas finais:")
            print(f"   • Total de candidaturas: {total_candidaturas}")
            
            # Contagem por status
            for status in status_options:
                count = Candidatura.query.filter_by(status=status).count()
                percentage = (count / total_candidaturas) * 100
                print(f"   • {status.capitalize()}: {count} ({percentage:.1f}%)")
            
            # Contagem por curso
            print(f"\n📚 Distribuição por curso:")
            for curso in cursos:
                count = Candidatura.query.filter_by(curso_id=curso.id).count()
                percentage = (count / total_candidaturas) * 100
                print(f"   • {curso.nome}: {count} ({percentage:.1f}%)")
            
            # Período das candidaturas
            oldest = Candidatura.query.order_by(Candidatura.data_candidatura.asc()).first()
            newest = Candidatura.query.order_by(Candidatura.data_candidatura.desc()).first()
            
            if oldest and newest:
                print(f"\n📅 Período das candidaturas:")
                print(f"   • Mais antiga: {oldest.data_candidatura.strftime('%d/%m/%Y')}")
                print(f"   • Mais recente: {newest.data_candidatura.strftime('%d/%m/%Y')}")
            
            print(f"\n✅ Script concluído com sucesso!")
            
        except Exception as e:
            print(f"❌ Erro: {e}")
            db.session.rollback()

if __name__ == '__main__':
    generate_test_candidaturas() 