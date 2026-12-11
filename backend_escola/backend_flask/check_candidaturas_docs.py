#!/usr/bin/env python3
"""
Script para verificar documentos das candidaturas no banco de dados
"""
import os
import sys
from flask import Flask
from sqlalchemy import text
from src.database import db

sys.path.insert(0, os.path.dirname(__file__))

def create_app():
    """Criar aplicação Flask"""
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'src', 'database', 'app.db')}"
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    return app

def check_candidaturas_docs():
    """Verificar documentos das candidaturas"""
    app = create_app()
    with app.app_context():
        try:
            # Usar SQL direto para evitar problemas de relacionamento
            result = db.session.execute(text('SELECT id, nome_candidato, email, documento_cpf FROM candidaturas'))
            candidaturas = result.fetchall()
            
            print(f"📋 Total de candidaturas: {len(candidaturas)}")
            
            for candidatura in candidaturas:
                print(f"\n🎯 Candidatura ID: {candidatura.id}")
                print(f"   Nome: {candidatura.nome_candidato}")
                print(f"   Email: {candidatura.email}")
                print(f"   Documento CPF: {candidatura.documento_cpf}")
                
                if candidatura.documento_cpf:
                    # Verificar se o arquivo existe
                    upload_path = os.path.join(os.path.dirname(__file__), 'src', 'uploads', candidatura.documento_cpf)
                    if os.path.exists(upload_path):
                        print(f"   ✅ Arquivo existe: {upload_path}")
                        print(f"   📏 Tamanho: {os.path.getsize(upload_path)} bytes")
                    else:
                        print(f"   ❌ Arquivo NÃO existe: {upload_path}")
                        
                        # Listar arquivos similares
                        uploads_dir = os.path.join(os.path.dirname(__file__), 'src', 'uploads')
                        if os.path.exists(uploads_dir):
                            files = os.listdir(uploads_dir)
                            print(f"   📁 Arquivos disponíveis em uploads:")
                            for file in files:
                                if candidatura.documento_cpf.lower() in file.lower() or 'image' in file.lower():
                                    print(f"      - {file}")
                else:
                    print(f"   ⚠️  Nenhum documento associado")
                    
        except Exception as e:
            print(f"❌ Erro: {e}")
            db.session.rollback()

if __name__ == '__main__':
    check_candidaturas_docs() 