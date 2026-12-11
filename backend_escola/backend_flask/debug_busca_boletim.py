"""
Script de debug para testar a busca de boletins
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))

from src.main import app
from src.models.boletim import Boletim
from src.services.pdf_extractor import normalizar_codigo_busca, normalizar_ano_letivo_busca

def debug_busca(codigo_aluno, trimestre, ano_letivo):
    """Testa a busca de boletim"""
    with app.app_context():
        print("="*60)
        print("DEBUG: Busca de Boletim")
        print("="*60)
        print(f"Código informado: {codigo_aluno}")
        print(f"Trimestre: {trimestre}")
        print(f"Ano Letivo: {ano_letivo}")
        print()
        
        # Normalizar código
        codigo_busca = normalizar_codigo_busca(codigo_aluno)
        print(f"Código normalizado para busca: {codigo_busca}")
        
        # Normalizar ano letivo
        ano_completo, ano_primeiro = normalizar_ano_letivo_busca(ano_letivo)
        print(f"Ano letivo completo: {ano_completo}")
        print(f"Ano letivo primeiro: {ano_primeiro}")
        print()
        
        # Listar todos os boletins
        print("📋 Todos os boletins no banco:")
        todos_boletins = Boletim.query.all()
        for b in todos_boletins:
            print(f"  ID: {b.id}")
            print(f"    Código Aluno: {b.codigo_aluno}")
            print(f"    Código Extraído: {b.codigo_extraido}")
            print(f"    Trimestre: {b.trimestre} | Trimestre Extraído: {b.trimestre_extraido}")
            print(f"    Ano: {b.ano_letivo} | Ano Extraído: {b.ano_letivo_extraido}")
            if b.codigo_aluno:
                codigo_norm = normalizar_codigo_busca(b.codigo_aluno)
                print(f"    Código normalizado: {codigo_norm}")
            if b.codigo_extraido:
                codigo_ext_norm = normalizar_codigo_busca(b.codigo_extraido)
                print(f"    Código extraído normalizado: {codigo_ext_norm}")
            print()
        
        # Buscar candidatos
        print("🔍 Boletins candidatos (por trimestre e ano):")
        from sqlalchemy import or_, and_
        trimestre_int = int(trimestre)
        ano_normalizado = str(ano_letivo).strip()
        
        boletins_candidatos = Boletim.query.filter(
            or_(
                and_(
                    Boletim.trimestre_extraido == trimestre_int,
                    Boletim.ano_letivo_extraido == ano_normalizado
                ),
                and_(
                    Boletim.trimestre == trimestre_int,
                    Boletim.ano_letivo == ano_normalizado
                ),
                and_(
                    Boletim.trimestre_extraido == trimestre_int,
                    Boletim.ano_letivo == ano_normalizado
                ),
                and_(
                    Boletim.trimestre == trimestre_int,
                    Boletim.ano_letivo_extraido == ano_normalizado
                )
            )
        ).all()
        
        print(f"  Encontrados {len(boletins_candidatos)} candidato(s)")
        for b in boletins_candidatos:
            codigo_boletim = b.codigo_extraido if b.codigo_extraido else b.codigo_aluno
            codigo_boletim_norm = normalizar_codigo_busca(codigo_boletim) if codigo_boletim else None
            match = "✅ MATCH" if codigo_boletim_norm == codigo_busca else "❌ NO MATCH"
            print(f"    {match} - Código: {codigo_boletim} (normalizado: {codigo_boletim_norm})")
        
        print()
        print("🎯 Resultado final:")
        boletim_encontrado = None
        for b in boletins_candidatos:
            codigo_boletim = b.codigo_extraido if b.codigo_extraido else b.codigo_aluno
            if codigo_boletim:
                codigo_boletim_norm = normalizar_codigo_busca(codigo_boletim)
                if codigo_boletim_norm == codigo_busca:
                    boletim_encontrado = b
                    break
        
        if boletim_encontrado:
            print(f"  ✅ Boletim encontrado! ID: {boletim_encontrado.id}")
        else:
            print(f"  ❌ Boletim NÃO encontrado")
        print("="*60)

if __name__ == '__main__':
    import sys
    if len(sys.argv) < 4:
        print("Uso: python debug_busca_boletim.py <codigo> <trimestre> <ano>")
        print("Exemplo: python debug_busca_boletim.py AL001 1 2024")
        sys.exit(1)
    
    codigo = sys.argv[1]
    trimestre = sys.argv[2]
    ano = sys.argv[3]
    
    debug_busca(codigo, trimestre, ano)

