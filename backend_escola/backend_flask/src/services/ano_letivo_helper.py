"""
Helper para formatar e normalizar anos letivos no formato "2025/2026"
"""
import re
from typing import Optional, Tuple


def formatar_ano_letivo(ano: Optional[str] = None) -> str:
    """
    Formata ano letivo no padrão "2025/2026"
    Se não fornecido, usa o ano atual e o próximo
    """
    if not ano:
        from datetime import datetime
        ano_atual = datetime.now().year
        return f"{ano_atual}/{ano_atual + 1}"
    
    ano_str = str(ano).strip()
    
    # Se já está no formato "2025/2026", retornar como está
    if '/' in ano_str:
        match = re.search(r'(\d{4})/(\d{4})', ano_str)
        if match:
            return f"{match.group(1)}/{match.group(2)}"
    
    # Se é apenas um ano, criar formato "2025/2026"
    match = re.search(r'(\d{4})', ano_str)
    if match:
        primeiro_ano = int(match.group(1))
        return f"{primeiro_ano}/{primeiro_ano + 1}"
    
    return ano_str


def obter_anos_letivos(quantidade: int = 5) -> list:
    """
    Retorna lista de anos letivos no formato "2025/2026"
    """
    from datetime import datetime
    ano_atual = datetime.now().year
    anos = []
    
    for i in range(quantidade):
        ano_inicio = ano_atual - i
        anos.append(f"{ano_inicio}/{ano_inicio + 1}")
    
    return anos


def normalizar_ano_letivo_para_armazenamento(ano_str: Optional[str]) -> Optional[str]:
    """
    Normaliza ano letivo para armazenamento no formato "2025/2026"
    Tenta sempre manter o formato completo
    """
    if not ano_str:
        return None
    
    ano_str = str(ano_str).strip()
    
    # Se já está no formato "2025/2026", retornar como está
    if '/' in ano_str:
        match = re.search(r'(\d{4})/(\d{4})', ano_str)
        if match:
            return f"{match.group(1)}/{match.group(2)}"
    
    # Se é apenas um ano, criar formato "2025/2026"
    match = re.search(r'(\d{4})', ano_str)
    if match:
        primeiro_ano = int(match.group(1))
        return f"{primeiro_ano}/{primeiro_ano + 1}"
    
    return ano_str

