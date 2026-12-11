#!/usr/bin/env python3
"""
Script para corrigir os nomes dos documentos das candidaturas no banco de dados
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

def fix_candidatura_docs():
    """Corrigir nomes dos documentos das candidaturas"""
    app = create_app()
    with app.app_context():
        try:
            # Listar arquivos disponíveis
            uploads_dir = os.path.join(os.path.dirname(__file__), 'src', 'uploads')
            if os.path.exists(uploads_dir):
                files = os.listdir(uploads_dir)
                print(f"📁 Arquivos disponíveis em uploads:")
                for file in files:
                    print(f"   - {file}")
            
            # Buscar candidaturas com documentos
            result = db.session.execute(text('SELECT id, nome_candidato, documento_cpf FROM candidaturas WHERE documento_cpf IS NOT NULL'))
            candidaturas = result.fetchall()
            
            print(f"\n📋 Total de candidaturas com documentos: {len(candidaturas)}")
            
            for candidatura in candidaturas:
                print(f"\n🎯 Candidatura ID: {candidatura.id}")
                print(f"   Nome: {candidatura.nome_candidato}")
                print(f"   Documento atual: {candidatura.documento_cpf}")
                
                # Verificar se o arquivo existe
                upload_path = os.path.join(uploads_dir, candidatura.documento_cpf)
                if os.path.exists(upload_path):
                    print(f"   ✅ Arquivo existe")
                else:
                    print(f"   ❌ Arquivo NÃO existe")
                    
                    # Tentar encontrar arquivo similar
                    for file in files:
                        if 'image' in file.lower() or candidatura.documento_cpf.lower().replace('.jpg', '').replace('.png', '') in file.lower():
                            print(f"   🔍 Arquivo similar encontrado: {file}")
                            
                            # Atualizar o banco de dados
                            try:
                                db.session.execute(
                                    text('UPDATE candidaturas SET documento_cpf = :new_name WHERE id = :id'),
                                    {'new_name': file, 'id': candidatura.id}
                                )
                                db.session.commit()
                                print(f"   ✅ Documento atualizado para: {file}")
                                break
                            except Exception as e:
                                print(f"   ❌ Erro ao atualizar: {e}")
                                db.session.rollback()
                    else:
                        print(f"   ⚠️  Nenhum arquivo similar encontrado")
                        
        except Exception as e:
            print(f"❌ Erro: {e}")
            db.session.rollback()

if __name__ == '__main__':
    fix_candidatura_docs() 