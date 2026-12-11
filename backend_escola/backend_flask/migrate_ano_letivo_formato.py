"""
Script de migração para atualizar formato de ano letivo para "2025/2026"
Atualiza colunas ano_letivo e ano_letivo_extraido para suportar formato completo
"""
import os
import sys
from sqlalchemy import text

# Adicionar src ao path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from src.database import db
from src.main import app
from src.models.boletim import Boletim
from src.services.ano_letivo_helper import normalizar_ano_letivo_para_armazenamento

def migrar_anos_letivos():
    """Atualiza anos letivos para formato '2025/2026'"""
    
    with app.app_context():
        try:
            print("🔍 Verificando anos letivos no banco...")
            
            # Buscar todos os boletins
            boletins = Boletim.query.all()
            atualizados = 0
            
            for boletim in boletins:
                atualizado = False
                
                # Atualizar ano_letivo se necessário
                if boletim.ano_letivo:
                    ano_formatado = normalizar_ano_letivo_para_armazenamento(boletim.ano_letivo)
                    if ano_formatado != boletim.ano_letivo:
                        boletim.ano_letivo = ano_formatado
                        atualizado = True
                        print(f"  📝 Boletim {boletim.id}: ano_letivo '{boletim.ano_letivo}' -> '{ano_formatado}'")
                
                # Atualizar ano_letivo_extraido se necessário
                if boletim.ano_letivo_extraido:
                    ano_formatado = normalizar_ano_letivo_para_armazenamento(boletim.ano_letivo_extraido)
                    if ano_formatado != boletim.ano_letivo_extraido:
                        boletim.ano_letivo_extraido = ano_formatado
                        atualizado = True
                        print(f"  📝 Boletim {boletim.id}: ano_letivo_extraido '{boletim.ano_letivo_extraido}' -> '{ano_formatado}'")
                
                if atualizado:
                    atualizados += 1
            
            # Atualizar tamanho da coluna se necessário (SQLite não suporta ALTER COLUMN, mas PostgreSQL sim)
            try:
                inspector = db.inspect(db.engine)
                columns = {col['name']: col for col in inspector.get_columns('boletins')}
                
                # Verificar se precisa atualizar tamanho (apenas para PostgreSQL)
                if 'postgresql' in str(db.engine.url).lower():
                    if columns.get('ano_letivo') and columns['ano_letivo']['type'].length < 11:
                        db.session.execute(text("ALTER TABLE boletins ALTER COLUMN ano_letivo TYPE VARCHAR(11)"))
                        print("  ✅ Coluna ano_letivo atualizada para VARCHAR(11)")
                    
                    if columns.get('ano_letivo_extraido') and columns['ano_letivo_extraido']['type'].length < 11:
                        db.session.execute(text("ALTER TABLE boletins ALTER COLUMN ano_letivo_extraido TYPE VARCHAR(11)"))
                        print("  ✅ Coluna ano_letivo_extraido atualizada para VARCHAR(11)")
            except Exception as e:
                print(f"  ⚠️  Não foi possível atualizar tamanho das colunas (normal para SQLite): {e}")
            
            # Commit das alterações
            db.session.commit()
            
            print("\n" + "="*60)
            print("✅ Migração concluída!")
            print(f"  - {atualizados} boletim(ns) atualizado(s)")
            print("="*60)
            
            return True
            
        except Exception as e:
            db.session.rollback()
            print(f"\n❌ Erro durante a migração: {str(e)}")
            import traceback
            traceback.print_exc()
            return False

if __name__ == '__main__':
    print("🚀 Iniciando migração de formato de ano letivo...")
    print("="*60)
    
    sucesso = migrar_anos_letivos()
    
    if sucesso:
        print("\n✅ Migração executada com sucesso!")
        sys.exit(0)
    else:
        print("\n❌ Migração falhou. Verifique os erros acima.")
        sys.exit(1)

