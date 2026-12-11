import sqlite3
import os
import uuid
from datetime import datetime

def migrate_database():
    """Migração para adicionar a coluna codigo_candidatura"""
    
    # Possíveis caminhos para o banco de dados
    possible_paths = [
        'database.db',
        'src/database.db',
        'src/database/app.db',
        '../database.db',
        'instance/database.db'
    ]
    
    db_path = None
    for path in possible_paths:
        if os.path.exists(path):
            db_path = path
            break
    
    if not db_path:
        print("❌ Banco de dados não encontrado nos caminhos:")
        for path in possible_paths:
            print(f"   - {path}")
        print("\n💡 Execute primeiro o reset_database.py ou inicie o Flask")
        return
    
    print(f"📁 Banco de dados encontrado em: {db_path}")
    
    try:
        # Conectar ao banco
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        print("🔄 Iniciando migração do banco de dados...")
        
        # Verificar se a tabela candidaturas existe
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='candidaturas'")
        if not cursor.fetchone():
            print("❌ Tabela candidaturas não existe. Execute primeiro o reset_database.py")
            conn.close()
            return
        
        # Verificar se a coluna já existe
        cursor.execute("PRAGMA table_info(candidaturas)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'codigo_candidatura' not in columns:
            print("📝 Adicionando coluna codigo_candidatura...")
            
            # Adicionar a coluna
            cursor.execute("""
                ALTER TABLE candidaturas 
                ADD COLUMN codigo_candidatura VARCHAR(10) UNIQUE NOT NULL DEFAULT ''
            """)
            
            # Gerar códigos para candidaturas existentes
            cursor.execute("SELECT id FROM candidaturas WHERE codigo_candidatura = '' OR codigo_candidatura IS NULL")
            existing_candidaturas = cursor.fetchall()
            
            for candidatura_id in existing_candidaturas:
                codigo = str(uuid.uuid4())[:8].upper()
                cursor.execute(
                    "UPDATE candidaturas SET codigo_candidatura = ? WHERE id = ?",
                    (codigo, candidatura_id[0])
                )
                print(f"   ✅ Gerado código {codigo} para candidatura {candidatura_id[0]}")
            
            conn.commit()
            print("✅ Coluna codigo_candidatura adicionada com sucesso!")
        else:
            print("✅ Coluna codigo_candidatura já existe!")
        
        # Verificar estrutura final
        cursor.execute("PRAGMA table_info(candidaturas)")
        columns = cursor.fetchall()
        print("\n📋 Estrutura atual da tabela candidaturas:")
        for column in columns:
            print(f"   - {column[1]} ({column[2]})")
        
        conn.close()
        print("\n🎉 Migração concluída com sucesso!")
        
    except Exception as e:
        print(f"❌ Erro durante a migração: {e}")
        if conn:
            conn.close()

if __name__ == "__main__":
    migrate_database() 