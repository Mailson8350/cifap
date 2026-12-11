"""
Script de migração para adicionar campos de extração automática ao modelo Boletim

Execute este script para atualizar o banco de dados com os novos campos:
- codigo_extraido
- trimestre_extraido
- ano_letivo_extraido
- nome_extraido
- turma_extraida
- dados_extraidos_automaticamente
- confianca_extracao
- data_extracao
- erros_extracao
- metodo_extracao

Uso:
    python migrate_boletim_extracao.py
"""
import os
import sys
from sqlalchemy import text

# Adicionar src ao path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from src.database import db
from src.main import app

def migrate_boletim_table():
    """Adiciona novos campos à tabela boletins"""
    
    with app.app_context():
        try:
            # Verificar se as colunas já existem
            inspector = db.inspect(db.engine)
            columns = [col['name'] for col in inspector.get_columns('boletins')]
            
            print("🔍 Verificando colunas existentes...")
            
            # Lista de colunas a adicionar
            novas_colunas = [
                ('codigo_extraido', 'VARCHAR(50)'),
                ('trimestre_extraido', 'INTEGER'),
                ('ano_letivo_extraido', 'VARCHAR(11)'),  # Formato "2025/2026"
                ('nome_extraido', 'VARCHAR(200)'),
                ('turma_extraida', 'VARCHAR(50)'),
                ('dados_extraidos_automaticamente', 'BOOLEAN DEFAULT 0'),
                ('confianca_extracao', 'FLOAT'),
                ('data_extracao', 'DATETIME'),
                ('erros_extracao', 'TEXT'),
                ('metodo_extracao', 'VARCHAR(50)'),
            ]
            
            colunas_adicionadas = []
            colunas_ja_existentes = []
            
            for nome_coluna, tipo_coluna in novas_colunas:
                if nome_coluna in columns:
                    print(f"  ⏭️  Coluna '{nome_coluna}' já existe")
                    colunas_ja_existentes.append(nome_coluna)
                else:
                    try:
                        # Adicionar coluna
                        if 'DEFAULT' in tipo_coluna:
                            # SQLite não suporta DEFAULT em ALTER TABLE da mesma forma
                            if 'sqlite' in str(db.engine.url):
                                sql = f"ALTER TABLE boletins ADD COLUMN {nome_coluna} {tipo_coluna.split(' DEFAULT')[0]}"
                            else:
                                sql = f"ALTER TABLE boletins ADD COLUMN {nome_coluna} {tipo_coluna}"
                        else:
                            sql = f"ALTER TABLE boletins ADD COLUMN {nome_coluna} {tipo_coluna}"
                        
                        db.session.execute(text(sql))
                        print(f"  ✅ Coluna '{nome_coluna}' adicionada")
                        colunas_adicionadas.append(nome_coluna)
                    except Exception as e:
                        print(f"  ❌ Erro ao adicionar coluna '{nome_coluna}': {str(e)}")
            
            # Adicionar índices
            print("\n🔍 Verificando índices...")
            
            indices_existentes = [idx['name'] for idx in inspector.get_indexes('boletins')]
            
            novos_indices = [
                ('idx_boletim_codigo_extraido', 'codigo_extraido'),
                ('idx_boletim_trimestre_extraido', 'trimestre_extraido'),
                ('idx_boletim_ano_extraido', 'ano_letivo_extraido'),
            ]
            
            for nome_indice, coluna in novos_indices:
                if nome_indice in indices_existentes:
                    print(f"  ⏭️  Índice '{nome_indice}' já existe")
                else:
                    try:
                        sql = f"CREATE INDEX {nome_indice} ON boletins ({coluna})"
                        db.session.execute(text(sql))
                        print(f"  ✅ Índice '{nome_indice}' criado")
                    except Exception as e:
                        print(f"  ❌ Erro ao criar índice '{nome_indice}': {str(e)}")
            
            # Criar índice composto
            indice_composto = 'idx_boletim_busca_extraido'
            if indice_composto not in indices_existentes:
                try:
                    sql = f"CREATE INDEX {indice_composto} ON boletins (codigo_extraido, trimestre_extraido, ano_letivo_extraido)"
                    db.session.execute(text(sql))
                    print(f"  ✅ Índice composto '{indice_composto}' criado")
                except Exception as e:
                    print(f"  ❌ Erro ao criar índice composto: {str(e)}")
            
            # Commit das alterações
            db.session.commit()
            
            print("\n" + "="*60)
            print("✅ Migração concluída!")
            print(f"  - {len(colunas_adicionadas)} coluna(s) adicionada(s)")
            print(f"  - {len(colunas_ja_existentes)} coluna(s) já existente(s)")
            print("="*60)
            
            return True
            
        except Exception as e:
            db.session.rollback()
            print(f"\n❌ Erro durante a migração: {str(e)}")
            import traceback
            traceback.print_exc()
            return False

if __name__ == '__main__':
    print("🚀 Iniciando migração da tabela boletins...")
    print("="*60)
    
    sucesso = migrate_boletim_table()
    
    if sucesso:
        print("\n✅ Migração executada com sucesso!")
        sys.exit(0)
    else:
        print("\n❌ Migração falhou. Verifique os erros acima.")
        sys.exit(1)

