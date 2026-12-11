#!/usr/bin/env python3
"""
Script para diagnosticar problemas no carregamento de dados do sistema
"""
import os
import sys
from flask import Flask
from src.database import db
from src.models.candidatura import Candidatura
from src.models.curso import Curso
from src.models.documento import Documento

sys.path.insert(0, os.path.dirname(__file__))

def create_app():
    """Criar aplicação Flask"""
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'src', 'database', 'app.db')}"
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    return app

def diagnose_data_loading():
    """Diagnosticar problemas no carregamento de dados"""
    app = create_app()
    
    with app.app_context():
        try:
            print("🔍 DIAGNÓSTICO DE CARREGAMENTO DE DADOS")
            print("=" * 50)
            
            # 1. Verificar conexão com banco de dados
            print("\n1️⃣ Verificando conexão com banco de dados...")
            try:
                from sqlalchemy import text
                db.session.execute(text("SELECT 1"))
                print("   ✅ Conexão com banco de dados: OK")
            except Exception as e:
                print(f"   ❌ Erro na conexão com banco: {e}")
                return
            
            # 2. Verificar tabelas
            print("\n2️⃣ Verificando tabelas...")
            tables = ['candidaturas', 'cursos', 'documentos']
            for table in tables:
                try:
                    result = db.session.execute(text(f"SELECT COUNT(*) FROM {table}"))
                    count = result.scalar()
                    print(f"   ✅ Tabela {table}: {count} registros")
                except Exception as e:
                    print(f"   ❌ Erro na tabela {table}: {e}")
            
            # 3. Verificar candidaturas
            print("\n3️⃣ Verificando candidaturas...")
            try:
                candidaturas = Candidatura.query.all()
                print(f"   ✅ Total de candidaturas: {len(candidaturas)}")
                
                if candidaturas:
                    # Verificar relacionamentos
                    for candidatura in candidaturas[:3]:  # Primeiras 3
                        print(f"   📋 Candidatura ID {candidatura.id}:")
                        print(f"      - Nome: {candidatura.nome_candidato}")
                        print(f"      - Email: {candidatura.email}")
                        print(f"      - Status: {candidatura.status}")
                        print(f"      - Curso ID: {candidatura.curso_id}")
                        
                        # Verificar relacionamento com curso
                        if candidatura.curso:
                            print(f"      - Curso: {candidatura.curso.nome}")
                        else:
                            print(f"      - ⚠️  Curso não encontrado (ID: {candidatura.curso_id})")
                        
                        # Verificar documentos
                        if candidatura.documentos:
                            print(f"      - Documentos: {len(candidatura.documentos)}")
                        else:
                            print(f"      - Documentos: 0")
                        
                        print()
                else:
                    print("   ⚠️  Nenhuma candidatura encontrada")
                    
            except Exception as e:
                print(f"   ❌ Erro ao verificar candidaturas: {e}")
            
            # 4. Verificar cursos
            print("\n4️⃣ Verificando cursos...")
            try:
                cursos = Curso.query.all()
                print(f"   ✅ Total de cursos: {len(cursos)}")
                
                if cursos:
                    for curso in cursos:
                        print(f"   📚 Curso ID {curso.id}: {curso.nome} ({curso.status})")
                        
                        # Verificar candidaturas do curso
                        candidaturas_curso = Candidatura.query.filter_by(curso_id=curso.id).count()
                        print(f"      - Candidaturas: {candidaturas_curso}")
                else:
                    print("   ⚠️  Nenhum curso encontrado")
                    
            except Exception as e:
                print(f"   ❌ Erro ao verificar cursos: {e}")
            
            # 5. Verificar estatísticas
            print("\n5️⃣ Verificando estatísticas...")
            try:
                total = Candidatura.query.count()
                pendentes = Candidatura.query.filter_by(status='pendente').count()
                em_analise = Candidatura.query.filter_by(status='em_analise').count()
                aprovadas = Candidatura.query.filter_by(status='aprovada').count()
                rejeitadas = Candidatura.query.filter_by(status='rejeitada').count()
                
                print(f"   📊 Estatísticas:")
                print(f"      - Total: {total}")
                print(f"      - Pendentes: {pendentes}")
                print(f"      - Em análise: {em_analise}")
                print(f"      - Aprovadas: {aprovadas}")
                print(f"      - Rejeitadas: {rejeitadas}")
                
            except Exception as e:
                print(f"   ❌ Erro ao calcular estatísticas: {e}")
            
            # 6. Verificar problemas potenciais
            print("\n6️⃣ Verificando problemas potenciais...")
            
            # Candidaturas sem curso
            candidaturas_sem_curso = Candidatura.query.filter_by(curso_id=None).count()
            if candidaturas_sem_curso > 0:
                print(f"   ⚠️  Candidaturas sem curso: {candidaturas_sem_curso}")
            
            # Candidaturas com curso inexistente
            cursos_ids = [curso.id for curso in Curso.query.all()]
            candidaturas_curso_inexistente = 0
            for candidatura in Candidatura.query.all():
                if candidatura.curso_id and candidatura.curso_id not in cursos_ids:
                    candidaturas_curso_inexistente += 1
            
            if candidaturas_curso_inexistente > 0:
                print(f"   ⚠️  Candidaturas com curso inexistente: {candidaturas_curso_inexistente}")
            
            # Candidaturas sem email
            candidaturas_sem_email = Candidatura.query.filter_by(email=None).count()
            if candidaturas_sem_email > 0:
                print(f"   ⚠️  Candidaturas sem email: {candidaturas_sem_email}")
            
            # Candidaturas sem CPF
            candidaturas_sem_cpf = Candidatura.query.filter_by(documento_cpf=None).count()
            if candidaturas_sem_cpf > 0:
                print(f"   ⚠️  Candidaturas sem CPF: {candidaturas_sem_cpf}")
            
            if candidaturas_sem_curso == 0 and candidaturas_curso_inexistente == 0 and candidaturas_sem_email == 0 and candidaturas_sem_cpf == 0:
                print("   ✅ Nenhum problema encontrado")
            
            # 7. Verificar performance
            print("\n7️⃣ Verificando performance...")
            try:
                import time
                start_time = time.time()
                Candidatura.query.all()
                end_time = time.time()
                print(f"   ⏱️  Tempo para carregar candidaturas: {(end_time - start_time)*1000:.2f}ms")
                
                start_time = time.time()
                Curso.query.all()
                end_time = time.time()
                print(f"   ⏱️  Tempo para carregar cursos: {(end_time - start_time)*1000:.2f}ms")
                
            except Exception as e:
                print(f"   ❌ Erro ao verificar performance: {e}")
            
            print("\n" + "=" * 50)
            print("✅ Diagnóstico concluído!")
            
        except Exception as e:
            print(f"❌ Erro geral: {e}")

if __name__ == '__main__':
    diagnose_data_loading() 