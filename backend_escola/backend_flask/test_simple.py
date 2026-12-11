#!/usr/bin/env python3
"""
Script simples para testar se o backend básico funciona
"""

import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from src.main import app

def test_basic():
    """Testa se o app Flask pode ser criado"""
    
    print("🧪 Testando criação do app Flask...")
    
    try:
        with app.app_context():
            print("✅ App Flask criado com sucesso")
            print("✅ Contexto de aplicação funcionando")
            
            # Testa se o banco pode ser acessado
            from src.database import db
            print("✅ Banco de dados acessível")
            
            # Testa se as tabelas existem
            from src.models.usuario import Usuario
            from src.models.evento import Evento
            from src.models.noticia import Noticia
            from src.models.curso import Curso
            
            print("✅ Todos os modelos importados com sucesso")
            
            # Conta registros
            usuarios_count = Usuario.query.count()
            eventos_count = Evento.query.count()
            noticias_count = Noticia.query.count()
            cursos_count = Curso.query.count()
            
            print(f"📊 Registros no banco:")
            print(f"   👥 Usuários: {usuarios_count}")
            print(f"   📅 Eventos: {eventos_count}")
            print(f"   📰 Notícias: {noticias_count}")
            print(f"   📚 Cursos: {cursos_count}")
            
            return True
            
    except Exception as e:
        print(f"❌ Erro: {str(e)}")
        return False

if __name__ == "__main__":
    success = test_basic()
    if success:
        print("\n🎉 Backend básico funcionando!")
    else:
        print("\n💥 Backend com problemas!") 