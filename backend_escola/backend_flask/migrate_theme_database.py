import sqlite3
import os

def migrate_theme_database():
    """Migração para adicionar novas colunas na tabela themes"""
    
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
        
        print("🔄 Iniciando migração da tabela themes...")
        
        # Verificar se a tabela themes existe
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='themes'")
        if not cursor.fetchone():
            print("❌ Tabela themes não existe. Execute primeiro o reset_database.py")
            conn.close()
            return
        
        # Verificar estrutura atual
        cursor.execute("PRAGMA table_info(themes)")
        existing_columns = [column[1] for column in cursor.fetchall()]
        print(f"📋 Colunas existentes: {existing_columns}")
        
        # Lista de novas colunas para adicionar
        new_columns = [
            ('accent_color', 'VARCHAR(7)'),
            ('surface_color', 'VARCHAR(7)'),
            ('text_primary_color', 'VARCHAR(7)'),
            ('text_secondary_color', 'VARCHAR(7)')
        ]
        
        # Adicionar cada nova coluna se não existir
        for column_name, column_type in new_columns:
            if column_name not in existing_columns:
                print(f"📝 Adicionando coluna {column_name}...")
                try:
                    cursor.execute(f"ALTER TABLE themes ADD COLUMN {column_name} {column_type}")
                    print(f"   ✅ Coluna {column_name} adicionada com sucesso!")
                except Exception as e:
                    print(f"   ⚠️ Erro ao adicionar {column_name}: {e}")
            else:
                print(f"✅ Coluna {column_name} já existe!")
        
        # Verificar estrutura final
        cursor.execute("PRAGMA table_info(themes)")
        columns = cursor.fetchall()
        print("\n📋 Estrutura final da tabela themes:")
        for column in columns:
            print(f"   - {column[1]} ({column[2]})")
        
        # Verificar se há dados na tabela
        cursor.execute("SELECT COUNT(*) FROM themes")
        count = cursor.fetchone()[0]
        print(f"\n📊 Total de registros na tabela themes: {count}")
        
        # Se não há dados, criar um registro padrão
        if count == 0:
            print("📝 Criando registro padrão...")
            cursor.execute("""
                INSERT INTO themes (
                    primary_color, secondary_color, logo_url,
                    accent_color, surface_color, text_primary_color, text_secondary_color
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (
                '#3B82F6', '#1E40AF', None,
                '#10B981', '#F3F4F6', '#1F2937', '#6B7280'
            ))
            conn.commit()
            print("   ✅ Registro padrão criado!")
        
        conn.close()
        print("\n🎉 Migração da tabela themes concluída com sucesso!")
        
    except Exception as e:
        print(f"❌ Erro durante a migração: {e}")
        if 'conn' in locals() and conn:
            conn.close()

if __name__ == "__main__":
    migrate_theme_database()
