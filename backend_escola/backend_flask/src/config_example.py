"""
Exemplo de configuração de banco de dados para produção
Este arquivo mostra como configurar múltiplos bancos de dados
"""
import os
from urllib.parse import quote_plus

def get_database_url():
    """
    Retorna a URL do banco de dados baseado no ambiente.
    
    Prioridade:
    1. DATABASE_URL (variável de ambiente) - usado por Render, Heroku, Railway, etc.
    2. Variáveis individuais (DB_HOST, DB_USER, etc.)
    3. SQLite (desenvolvimento local)
    """
    # Opção 1: DATABASE_URL completa (mais comum em produção)
    if os.getenv('DATABASE_URL'):
        # Alguns provedores usam postgres:// em vez de postgresql://
        database_url = os.getenv('DATABASE_URL')
        if database_url.startswith('postgres://'):
            database_url = database_url.replace('postgres://', 'postgresql://', 1)
        return database_url
    
    # Opção 2: Variáveis individuais
    db_host = os.getenv('DB_HOST')
    db_user = os.getenv('DB_USER')
    db_password = os.getenv('DB_PASSWORD')
    db_name = os.getenv('DB_NAME')
    db_port = os.getenv('DB_PORT', '5432')
    
    if all([db_host, db_user, db_password, db_name]):
        # PostgreSQL
        if 'postgres' in db_host.lower() or db_port == '5432':
            return f"postgresql://{db_user}:{quote_plus(db_password)}@{db_host}:{db_port}/{db_name}"
        # MySQL
        elif 'mysql' in db_host.lower() or db_port == '3306':
            return f"mysql+pymysql://{db_user}:{quote_plus(db_password)}@{db_host}:{db_port}/{db_name}?charset=utf8mb4"
    
    # Opção 3: SQLite (desenvolvimento)
    return f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"

# Exemplo de uso no main.py:
# app.config['SQLALCHEMY_DATABASE_URI'] = get_database_url()

