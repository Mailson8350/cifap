"""
Script para debugar a busca pública de boletins
Mostra todos os boletins e como a busca os encontra
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from src.main import app
from src.database import db
from src.models.boletim import Boletim
from src.services.pdf_extractor import normalizar_codigo, normalizar_trimestre_completo, comparar_anos_letivos

def debug_busca_publica():
    """Debugar busca pública"""
    with app.app_context():
        print("=" * 80)
        print("🔍 DEBUG: Busca Pública de Boletins")
        print("=" * 80)
        
        # Listar todos os boletins
        boletins = Boletim.query.all()
        print(f"\n📊 Total de boletins no banco: {len(boletins)}")
        
        if not boletins:
            print("❌ Nenhum boletim encontrado no banco!")
            return
        
        print("\n" + "=" * 80)
        print("📋 Boletins armazenados:")
        print("=" * 80)
        
        for idx, b in enumerate(boletins, 1):
            print(f"\n{idx}. Boletim ID: {b.id}")
            print(f"   Código Aluno (manual): {b.codigo_aluno}")
            print(f"   Código Extraído: {b.codigo_extraido}")
            print(f"   Trimestre (manual): {b.trimestre}")
            print(f"   Trimestre Extraído: {b.trimestre_extraido}")
            print(f"   Ano Letivo (manual): {b.ano_letivo}")
            print(f"   Ano Letivo Extraído: {b.ano_letivo_extraido}")
            print(f"   Dados Extraídos Automaticamente: {b.dados_extraidos_automaticamente}")
            
            # Normalizar para comparação
            codigo_manual_norm = normalizar_codigo(b.codigo_aluno) if b.codigo_aluno else None
            codigo_extraido_norm = normalizar_codigo(b.codigo_extraido) if b.codigo_extraido else None
            print(f"   Código Manual Normalizado: {codigo_manual_norm}")
            print(f"   Código Extraído Normalizado: {codigo_extraido_norm}")
        
        # Testar busca com exemplo
        print("\n" + "=" * 80)
        print("🧪 Teste de Busca:")
        print("=" * 80)
        
        # Exemplo de busca
        codigo_teste = "025/B123"
        trimestre_teste = 1
        ano_teste = "2025/2026"
        
        print(f"\n🔎 Buscando:")
        print(f"   Código: {codigo_teste}")
        print(f"   Trimestre: {trimestre_teste}")
        print(f"   Ano Letivo: {ano_teste}")
        
        codigo_teste_norm = normalizar_codigo(codigo_teste)
        trimestre_completo_teste = normalizar_trimestre_completo(str(trimestre_teste))
        
        print(f"\n   Código Normalizado: {codigo_teste_norm}")
        print(f"   Trimestre Completo: {trimestre_completo_teste}")
        
        # Buscar boletins por trimestre
        boletins_trimestre = Boletim.query.filter(
            db.or_(
                Boletim.trimestre_extraido == trimestre_completo_teste,
                Boletim.trimestre_extraido == str(trimestre_teste),
                Boletim.trimestre == trimestre_teste
            )
        ).all()
        
        print(f"\n   📊 Boletins encontrados por trimestre: {len(boletins_trimestre)}")
        
        # Filtrar por ano
        boletins_candidatos = []
        for b in boletins_trimestre:
            ano_boletim_extraido = b.ano_letivo_extraido
            ano_boletim_manual = b.ano_letivo
            
            match_ano = False
            if ano_boletim_extraido and comparar_anos_letivos(ano_boletim_extraido, ano_teste):
                match_ano = True
            if not match_ano and ano_boletim_manual and comparar_anos_letivos(ano_boletim_manual, ano_teste):
                match_ano = True
            
            if match_ano:
                boletins_candidatos.append(b)
        
        print(f"   📊 Boletins encontrados por ano: {len(boletins_candidatos)}")
        
        # Filtrar por código
        boletim_encontrado = None
        print(f"\n   🔍 Comparando códigos:")
        for b in boletins_candidatos:
            codigo_boletim = b.codigo_extraido if b.codigo_extraido else b.codigo_aluno
            if codigo_boletim:
                codigo_boletim_norm = normalizar_codigo(codigo_boletim)
                print(f"      - Boletim {b.id}: '{codigo_boletim}' -> '{codigo_boletim_norm}'")
                print(f"        Comparando: '{codigo_boletim_norm}' == '{codigo_teste_norm}'? {codigo_boletim_norm == codigo_teste_norm}")
                if codigo_boletim_norm == codigo_teste_norm:
                    boletim_encontrado = b
                    break
        
        if boletim_encontrado:
            print(f"\n   ✅ Boletim encontrado! ID: {boletim_encontrado.id}")
        else:
            print(f"\n   ❌ Boletim NÃO encontrado!")
            print(f"\n   💡 Possíveis causas:")
            print(f"      1. Código extraído tem texto extra (ex: '025/B123 ANO LECTIVO')")
            print(f"      2. Código do usuário não corresponde ao código armazenado")
            print(f"      3. Trimestre ou ano letivo não correspondem")

if __name__ == '__main__':
    debug_busca_publica()

