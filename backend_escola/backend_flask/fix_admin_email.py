#!/usr/bin/env python3
"""
Script para corrigir o email do administrador no banco de dados
"""

import os
import sys

# Adicionar o diretório src ao path
sys.path.insert(0, os.path.dirname(__file__))

from flask import Flask
from src.database import db
from src.models.usuario import Usuario

def create_app():
    """Criar aplicação Flask"""
    app = Flask(__name__)
    
    # Configuração do banco de dados
    app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'src', 'database', 'app.db')}"
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    
    return app

def fix_admin_email():
    """Corrigir o email do administrador"""
    app = create_app()
    
    with app.app_context():
        try:
            # Buscar o usuário administrador
            admin = Usuario.query.filter_by(cargo='administrador').first()
            
            if admin:
                print(f"Email atual: {admin.email}")
                
                # Corrigir o email se necessário
                if admin.email == 'admin@gmail.com.com':
                    admin.email = 'admin@gmail.com'
                    db.session.commit()
                    print("✅ Email corrigido para: admin@gmail.com")
                else:
                    print("✅ Email já está correto")
                    
                print(f"Usuário: {admin.nome}")
                print(f"Cargo: {admin.cargo}")
                print(f"Ativo: {admin.ativo}")
            else:
                print("❌ Nenhum usuário administrador encontrado")
                
        except Exception as e:
            print(f"❌ Erro: {e}")
            db.session.rollback()

if __name__ == '__main__':
    fix_admin_email() 