"""
Migração: Alterar coluna trimestre_extraido de INTEGER para VARCHAR(20)
para armazenar formato completo "1º Trimestre", "2º Trimestre", "3º Trimestre"
"""
import sqlite3
import os
from pathlib import Path

def migrate_trimestre_completo():
    """Altera o tipo da coluna trimestre_extraido para VARCHAR(20)"""
    
    # Encontrar o arquivo do banco de dados
    # Caminhos possíveis baseados na configuração do Flask
    possible_paths = [
        Path(__file__).parent / 'src' / 'database' / 'app.db',  # Caminho padrão do Flask
        Path(__file__).parent / 'app.db',  # Raiz do projeto
        Path(__file__).parent / 'instance' / 'escola.db',
        Path(__file__).parent / 'escola.db',
    ]
    
    db_path = None
    for path in possible_paths:
        if path.exists():
            db_path = path
            break
    
    if not db_path:
        print(f"❌ Banco de dados não encontrado. Procurando em:")
        for path in possible_paths:
            print(f"   - {path}")
        return False
    
    print(f"📁 Banco de dados encontrado: {db_path}")
    
    try:
        conn = sqlite3.connect(str(db_path))
        cursor = conn.cursor()
        
        # Verificar se a coluna existe e seu tipo atual
        cursor.execute("PRAGMA table_info(boletins)")
        columns = cursor.fetchall()
        
        trimestre_extraido_exists = False
        for col in columns:
            if col[1] == 'trimestre_extraido':
                trimestre_extraido_exists = True
                current_type = col[2].upper()
                print(f"📋 Coluna trimestre_extraido encontrada. Tipo atual: {current_type}")
                break
        
        if not trimestre_extraido_exists:
            print("⚠️  Coluna trimestre_extraido não encontrada. Criando...")
            cursor.execute("""
                ALTER TABLE boletins 
                ADD COLUMN trimestre_extraido VARCHAR(20)
            """)
            print("✅ Coluna trimestre_extraido criada como VARCHAR(20)")
        elif 'INTEGER' in current_type or 'INT' in current_type:
            print("🔄 Convertendo dados existentes...")
            
            # Criar tabela temporária com nova estrutura
            cursor.execute("""
                CREATE TABLE boletins_new (
                    id INTEGER PRIMARY KEY,
                    codigo_aluno VARCHAR(50) NOT NULL,
                    trimestre INTEGER NOT NULL,
                    ano_letivo VARCHAR(11) NOT NULL,
                    caminho_pdf VARCHAR(500) NOT NULL,
                    data_geracao DATETIME,
                    data_atualizacao DATETIME,
                    aluno_id INTEGER,
                    codigo_extraido VARCHAR(50),
                    trimestre_extraido VARCHAR(20),
                    ano_letivo_extraido VARCHAR(11),
                    nome_extraido VARCHAR(200),
                    turma_extraida VARCHAR(50),
                    dados_extraidos_automaticamente BOOLEAN DEFAULT 0,
                    confianca_extracao REAL,
                    data_extracao DATETIME,
                    erros_extracao TEXT,
                    metodo_extracao VARCHAR(50),
                    FOREIGN KEY (aluno_id) REFERENCES alunos(id)
                )
            """)
            
            # Copiar dados, convertendo trimestre_extraido de int para string formato "1º Trimestre"
            cursor.execute("""
                INSERT INTO boletins_new 
                SELECT 
                    id,
                    codigo_aluno,
                    trimestre,
                    ano_letivo,
                    caminho_pdf,
                    data_geracao,
                    data_atualizacao,
                    aluno_id,
                    codigo_extraido,
                    CASE 
                        WHEN trimestre_extraido = 1 THEN '1º Trimestre'
                        WHEN trimestre_extraido = 2 THEN '2º Trimestre'
                        WHEN trimestre_extraido = 3 THEN '3º Trimestre'
                        ELSE NULL
                    END as trimestre_extraido,
                    ano_letivo_extraido,
                    nome_extraido,
                    turma_extraida,
                    dados_extraidos_automaticamente,
                    confianca_extracao,
                    data_extracao,
                    erros_extracao,
                    metodo_extracao
                FROM boletins
            """)
            
            # Remover tabela antiga e renomear nova
            cursor.execute("DROP TABLE boletins")
            cursor.execute("ALTER TABLE boletins_new RENAME TO boletins")
            
            # Recriar índices
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_boletim_lookup 
                ON boletins(codigo_aluno, trimestre, ano_letivo)
            """)
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_boletim_busca_extraido 
                ON boletins(codigo_extraido, trimestre_extraido, ano_letivo_extraido)
            """)
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_boletim_codigo_aluno 
                ON boletins(codigo_aluno)
            """)
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_boletim_ano_letivo 
                ON boletins(ano_letivo)
            """)
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_boletim_codigo_extraido 
                ON boletins(codigo_extraido)
            """)
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_boletim_trimestre_extraido 
                ON boletins(trimestre_extraido)
            """)
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_boletim_ano_letivo_extraido 
                ON boletins(ano_letivo_extraido)
            """)
            
            print("✅ Dados convertidos e coluna alterada para VARCHAR(20)")
        else:
            print(f"✅ Coluna já está no formato correto: {current_type}")
        
        conn.commit()
        conn.close()
        
        print("✅ Migração concluída com sucesso!")
        return True
        
    except Exception as e:
        print(f"❌ Erro durante a migração: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == '__main__':
    print("🚀 Iniciando migração: trimestre_extraido para formato completo...")
    success = migrate_trimestre_completo()
    if success:
        print("\n✅ Migração concluída!")
    else:
        print("\n❌ Migração falhou!")

