"""
Script para corrigir códigos extraídos que têm texto extra como "ANO LECTIVO"
"""
import sys
import os
import re
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from src.main import app
from src.database import db
from src.models.boletim import Boletim
from src.services.pdf_extractor import normalizar_codigo

def limpar_codigo_extraido(codigo: str) -> str:
    """Remove texto extra comum dos códigos extraídos"""
    if not codigo:
        return codigo
    
    codigo_limpo = codigo
    # Remover padrões comuns de texto extra
    codigo_limpo = re.sub(r'\s+(ANO\s+(LECTIVO|LETIVO))', '', codigo_limpo, flags=re.IGNORECASE)
    codigo_limpo = re.sub(r'\s+(TRIMESTRE|TRIM)', '', codigo_limpo, flags=re.IGNORECASE)
    codigo_limpo = re.sub(r'\s+(1|2|3)[º°]?\s*TRIMESTRE', '', codigo_limpo, flags=re.IGNORECASE)
    codigo_limpo = codigo_limpo.strip()
    
    return normalizar_codigo(codigo_limpo)

def corrigir_codigos():
    """Corrige códigos extraídos com texto extra"""
    with app.app_context():
        print("=" * 80)
        print("🔧 Corrigindo códigos extraídos com texto extra")
        print("=" * 80)
        
        # Buscar boletins com dados extraídos automaticamente
        boletins = Boletim.query.filter(
            Boletim.dados_extraidos_automaticamente == True,
            Boletim.codigo_extraido.isnot(None)
        ).all()
        
        print(f"\n📊 Boletins encontrados: {len(boletins)}")
        
        corrigidos = 0
        for b in boletins:
            codigo_original = b.codigo_extraido
            codigo_limpo = limpar_codigo_extraido(codigo_original)
            
            if codigo_original != codigo_limpo:
                print(f"\n📝 Boletim ID {b.id}:")
                print(f"   Antes: '{codigo_original}'")
                print(f"   Depois: '{codigo_limpo}'")
                
                # Atualizar código extraído
                b.codigo_extraido = codigo_limpo
                
                # Se o código manual também tem o mesmo problema, corrigir também
                if b.codigo_aluno == codigo_original:
                    b.codigo_aluno = codigo_limpo
                    print(f"   ✅ Código manual também atualizado")
                
                corrigidos += 1
        
        if corrigidos > 0:
            db.session.commit()
            print(f"\n✅ {corrigidos} boletim(ns) corrigido(s)!")
        else:
            print(f"\n✅ Nenhum boletim precisou ser corrigido.")

if __name__ == '__main__':
    corrigir_codigos()

