"""
Serviço para extrair dados de boletins em PDF
Extrai: Id do Aluno, Trimestre, Ano Letivo, Nome, Turma
"""
import re
import logging
from typing import Dict, Optional, Tuple
from datetime import datetime

try:
    import pdfplumber
    PDFPLUMBER_AVAILABLE = True
except ImportError:
    PDFPLUMBER_AVAILABLE = False
    logging.warning("pdfplumber não disponível. Instale com: pip install pdfplumber")

try:
    import PyPDF2
    PYPDF2_AVAILABLE = True
except ImportError:
    PYPDF2_AVAILABLE = False
    logging.warning("PyPDF2 não disponível. Instale com: pip install PyPDF2")

logger = logging.getLogger(__name__)


def normalizar_codigo(codigo: str) -> str:
    """
    Normaliza Id do aluno para comparação (busca)
    Remove apenas espaços extras, converte para maiúsculas
    PRESERVA todos os outros caracteres (hífens, pontos, etc.)
    Ex: "AL-001" -> "AL-001", "al 001" -> "AL 001"
    """
    if not codigo:
        return ""
    # Apenas remover espaços extras e converter para maiúsculas
    codigo = str(codigo).strip()
    # Remover apenas múltiplos espaços consecutivos
    codigo = re.sub(r'\s+', ' ', codigo)
    return codigo.upper()


def normalizar_codigo_busca(codigo: str) -> str:
    """
    Normaliza código para busca (remove separadores para comparação flexível)
    Usado apenas na busca, não no armazenamento
    Ex: "AL-001" -> "AL001", "AL 001" -> "AL001"
    """
    if not codigo:
        return ""
    codigo = str(codigo).strip()
    # Remover espaços, hífens, underscores, pontos para busca flexível
    codigo = codigo.replace(' ', '').replace('-', '').replace('_', '').replace('.', '')
    return codigo.upper()


def normalizar_trimestre(trimestre_str: str) -> Optional[int]:
    """
    Normaliza trimestre para comparação (retorna apenas o número)
    Aceita: 1, 2, 3, "1", "T1", "1º Trimestre", "Primeiro Trimestre"
    Retorna: 1, 2 ou 3
    """
    if not trimestre_str:
        return None
    
    # Se já é um número
    if isinstance(trimestre_str, int):
        if trimestre_str in [1, 2, 3]:
            return trimestre_str
        return None
    
    trimestre_str = str(trimestre_str).strip().upper()
    
    # Padrões para encontrar trimestre
    patterns = [
        r'\b([123])\s*(?:º|°|o|st|nd|rd)?\s*(?:trimestre|trim|t)',
        r'(?:trimestre|trim|t)[:\s]*([123])',
        r'\b([123])\b'
    ]
    
    for pattern in patterns:
        match = re.search(pattern, trimestre_str, re.IGNORECASE)
        if match:
            try:
                trimestre = int(match.group(1))
                if trimestre in [1, 2, 3]:
                    return trimestre
            except (ValueError, IndexError):
                continue
    
    # Tentar converter diretamente
    try:
        trimestre = int(trimestre_str)
        if trimestre in [1, 2, 3]:
            return trimestre
    except ValueError:
        pass
    
    return None


def normalizar_trimestre_completo(trimestre_str: str) -> Optional[str]:
    """
    Normaliza trimestre preservando o formato completo "1º Trimestre"
    Aceita: 1, 2, 3, "1", "T1", "1º Trimestre", "1º trimestre", "Primeiro Trimestre"
    Retorna: "1º Trimestre", "2º Trimestre", ou "3º Trimestre"
    """
    if not trimestre_str:
        return None
    
    # Se já é um número, converter para formato completo
    if isinstance(trimestre_str, int):
        if trimestre_str in [1, 2, 3]:
            return f"{trimestre_str}º Trimestre"
        return None
    
    trimestre_str_original = str(trimestre_str).strip()
    trimestre_str = trimestre_str_original.upper()
    
    # Padrão para capturar formato completo "1º Trimestre" ou "1º trimestre"
    pattern_completo = r'\b([123])\s*(º|°|o)\s*(?:trimestre|trim)\b'
    match_completo = re.search(pattern_completo, trimestre_str_original, re.IGNORECASE)
    if match_completo:
        numero = match_completo.group(1)
        simbolo = match_completo.group(2)
        return f"{numero}{simbolo} Trimestre"
    
    # Padrões para encontrar apenas o número
    patterns = [
        r'\b([123])\s*(?:º|°|o|st|nd|rd)?\s*(?:trimestre|trim|t)',
        r'(?:trimestre|trim|t)[:\s]*([123])',
        r'\b([123])\b'
    ]
    
    for pattern in patterns:
        match = re.search(pattern, trimestre_str, re.IGNORECASE)
        if match:
            try:
                trimestre = int(match.group(1))
                if trimestre in [1, 2, 3]:
                    return f"{trimestre}º Trimestre"
            except (ValueError, IndexError):
                continue
    
    # Tentar converter diretamente
    try:
        trimestre = int(trimestre_str_original)
        if trimestre in [1, 2, 3]:
            return f"{trimestre}º Trimestre"
    except ValueError:
        pass
    
    return None


def normalizar_ano_letivo(ano_str: str) -> Optional[str]:
    """
    Normaliza ano letivo para extração no formato "2025/2026"
    Aceita: "2024", "2024/2025", "Ano Letivo 2024"
    Retorna: "2024/2025" (formato completo)
    """
    if not ano_str:
        return None
    
    ano_str = str(ano_str).strip()
    
    # Se já está no formato "2025/2026", retornar como está
    if '/' in ano_str:
        match = re.search(r'(\d{4})/(\d{4})', ano_str)
        if match:
            return f"{match.group(1)}/{match.group(2)}"
    
    # Extrair primeiro ano e criar formato completo
    match = re.search(r'(\d{4})', ano_str)
    if match:
        primeiro_ano = int(match.group(1))
        return f"{primeiro_ano}/{primeiro_ano + 1}"
    
    return None


def normalizar_ano_letivo_busca(ano_str: str) -> tuple:
    """
    Normaliza ano letivo para busca flexível
    Aceita: "2024", "2024/2025", "2025/2026"
    Retorna: tupla com (ano_completo, primeiro_ano) para comparação flexível
    Ex: "2025/2026" -> ("2025/2026", "2025")
        "2025" -> ("2025", "2025")
    """
    if not ano_str:
        return (None, None)
    
    ano_str = str(ano_str).strip()
    
    # Se tem formato "2025/2026"
    if '/' in ano_str:
        match = re.search(r'(\d{4})/(\d{4})', ano_str)
        if match:
            primeiro_ano = match.group(1)
            segundo_ano = match.group(2)
            return (f"{primeiro_ano}/{segundo_ano}", primeiro_ano)
    
    # Se é apenas um ano
    match = re.search(r'(\d{4})', ano_str)
    if match:
        ano = match.group(1)
        return (ano, ano)
    
    return (ano_str, None)


def comparar_anos_letivos(ano1: str, ano2: str) -> bool:
    """
    Compara dois anos letivos de forma flexível
    Aceita: "2025" == "2025/2026", "2025/2026" == "2025", "2025/2026" == "2025/2026"
    """
    if not ano1 or not ano2:
        return False
    
    ano1_str = str(ano1).strip()
    ano2_str = str(ano2).strip()
    
    # Comparação exata
    if ano1_str == ano2_str:
        return True
    
    # Extrair primeiro ano de cada
    match1 = re.search(r'(\d{4})', ano1_str)
    match2 = re.search(r'(\d{4})', ano2_str)
    
    if match1 and match2:
        primeiro_ano1 = match1.group(1)
        primeiro_ano2 = match2.group(1)
        
        # Se os primeiros anos são iguais, consideramos match
        if primeiro_ano1 == primeiro_ano2:
            return True
    
    return False


def extrair_texto_pdf(caminho_pdf: str) -> Tuple[str, str]:
    """
    Extrai texto de um PDF usando pdfplumber ou PyPDF2
    Retorna: (texto_completo, metodo_usado)
    """
    texto = ""
    metodo = "texto_nativo"
    
    # Tentar com pdfplumber primeiro (melhor qualidade)
    if PDFPLUMBER_AVAILABLE:
        try:
            with pdfplumber.open(caminho_pdf) as pdf:
                paginas_texto = []
                for pagina in pdf.pages:
                    texto_pagina = pagina.extract_text()
                    if texto_pagina:
                        paginas_texto.append(texto_pagina)
                texto = "\n".join(paginas_texto)
                metodo = "pdfplumber"
                if texto:
                    return texto, metodo
        except Exception as e:
            logger.warning(f"Erro ao extrair com pdfplumber: {e}")
    
    # Fallback para PyPDF2
    if PYPDF2_AVAILABLE:
        try:
            with open(caminho_pdf, 'rb') as arquivo:
                leitor = PyPDF2.PdfReader(arquivo)
                paginas_texto = []
                for pagina in leitor.pages:
                    texto_pagina = pagina.extract_text()
                    if texto_pagina:
                        paginas_texto.append(texto_pagina)
                texto = "\n".join(paginas_texto)
                metodo = "pypdf2"
                if texto:
                    return texto, metodo
        except Exception as e:
            logger.warning(f"Erro ao extrair com PyPDF2: {e}")
    
    return texto, metodo


def extrair_dados_boletim(caminho_pdf: str, ano_letivo_fornecido: Optional[str] = None) -> Dict:
    """
    Extrai dados de um boletim em PDF.
    
    REGRAS ATUAIS:
    - O sistema deve extrair **apenas o Id do aluno** a partir do PDF.
    - O Trimestre e o Ano Letivo **não** são mais extraídos do PDF;
      eles serão informados manualmente no momento do upload pelo admin.
    - O Id deve ser preservado "na íntegra", mantendo todos os caracteres
      relevantes (hífens, pontos, barras, etc.), apenas normalizando
      espaços extras e caixa (maiúsculas) para comparação.
    
    Args:
        caminho_pdf: Caminho para o arquivo PDF
        ano_letivo_fornecido: Mantido apenas por compatibilidade, mas
            NÃO é mais utilizado para extração automática.
    
    Returns:
        Dict com os dados extraídos:
        {
            'codigo_extraido': str,
            'trimestre_extraido': None,
            'ano_letivo_extraido': None,
            'nome_extraido': str (opcional),
            'turma_extraida': str (opcional),
            'confianca': float,
            'metodo': str,
            'erros': list
        }
    """
    resultado = {
        'codigo_extraido': None,
        'trimestre_extraido': None,
        'ano_letivo_extraido': None,
        'nome_extraido': None,
        'turma_extraida': None,
        'confianca': 0.0,
        'metodo': 'texto_nativo',
        'erros': []
    }
    
    try:
        # Extrair texto do PDF
        texto, metodo = extrair_texto_pdf(caminho_pdf)
        resultado['metodo'] = metodo
        
        if not texto or len(texto.strip()) < 10:
            resultado['erros'].append("PDF não contém texto suficiente ou está vazio")
            return resultado
        
        # Normalizar texto (remover quebras de linha excessivas)
        texto_normalizado = re.sub(r'\n{3,}', '\n\n', texto)
        
        # Padrões de regex para extração - CAPTURAR ID COMPLETO
        padroes = {
            'codigo': [
                r'(?:id|Id|ID)[:\s]+([A-Z0-9\-\.\s\/]{3,30})',  # Prioridade: procurar por "Id" primeiro
                r'(?:código|cod\.?|matrícula|matr\.?)[:\s]+([A-Z0-9\-\.\s\/]{3,30})',  # Removido "número|nº|num." para evitar coincidências
                r'(?:aluno|estudante)[:\s]+([A-Z0-9\-\.\/]{3,30})',
                r'\b([A-Z]{1,6}[\s\-\.\/]?[0-9]{1,10}[A-Z0-9\-\.\/\s]*)\b',  # Padrão mais flexível para códigos completos
                r'(?:id|Id|ID|código|cod)[:\s]*([^\n:]{3,30})',  # Captura qualquer coisa após "Id:" ou "código:" até quebra de linha
            ],
            'trimestre': [
                r'([123])\s*(º|°|o)\s*(?:trimestre|trim)\b',  # Captura formato completo "1º Trimestre"
                r'(?:trimestre|trim\.?|t)[:\s]*([123])',
                r'([123])\s*(?:º|°|o|st|nd|rd)?\s*(?:trimestre|trim)',
                r'\b([123])\s*(?:trimestre|trim|t)\b',
            ],
            'ano_letivo': [
                r'(?:ano\s+letivo|ano\s+lectivo|ano)[:\s]+(\d{4})',
                r'(\d{4})\s*(?:[/\-])\s*(\d{4})?',  # 2024/2025
                r'\b(20\d{2})\b',  # Qualquer ano 2000-2099
            ],
            'nome': [
                r'(?:nome|nome\s+completo|estudante)[:\s]+([A-ZÁÉÍÓÚÇÃÕÊÔ\s]{5,50})',
                r'([A-ZÁÉÍÓÚÇÃÕÊÔ][a-záéíóúçãõêô\s]{4,49})',  # Nome próprio
            ],
            'turma': [
                r'(?:turma|classe|classe)[:\s]+([A-Z0-9\-\.\s]{2,20})',
                r'\b([A-Z]{1,3}[\s\-]?[0-9]{1,3}[A-Z]?)\b',  # Ex: 10A, 12B
            ]
        }
        
        # Extrair **Id do aluno** - PRESERVAR TODOS OS CARACTERES (mas limpar texto extra)
        for padrao in padroes['codigo']:
            matches = re.finditer(padrao, texto_normalizado, re.IGNORECASE | re.MULTILINE)
            for match in matches:
                codigo_candidato = match.group(1).strip()

                # CORTAR QUALQUER COISA APÓS O PRÓPRIO ID
                # Ex.: "22/2130 NOME COMPLETO" -> "22/2130"
                # Estratégia: se após um espaço vier uma palavra com >= 2 letras
                # (normalmente o início do nome), cortamos ali.
                codigo_candidato = re.split(
                    r'\s+(?=[A-Za-zÁÉÍÓÚÃÕÂÊÔÇ]{2,}(?:\s|$))',
                    codigo_candidato
                )[0].strip()
                
                # Limpar texto extra comum que pode ser capturado acidentalmente
                # Remover frases como "ANO LECTIVO", "ANO LETIVO", "TRIMESTRE", etc.
                codigo_limpo = codigo_candidato
                # Remover padrões comuns de texto extra
                codigo_limpo = re.sub(r'\s+(ANO\s+(LECTIVO|LETIVO))', '', codigo_limpo, flags=re.IGNORECASE)
                codigo_limpo = re.sub(r'\s+(TRIMESTRE|TRIM)', '', codigo_limpo, flags=re.IGNORECASE)
                codigo_limpo = re.sub(r'\s+(1|2|3)[º°]?\s*TRIMESTRE', '', codigo_limpo, flags=re.IGNORECASE)
                codigo_limpo = codigo_limpo.strip()
                
                # Preservar Id completo, apenas normalizar espaços e maiúsculas
                codigo_completo = normalizar_codigo(codigo_limpo)
                
                # Verificar se tem pelo menos 3 caracteres alfanuméricos (sem contar espaços e separadores)
                caracteres_validos = len(codigo_completo.replace(' ', '').replace('-', '').replace('.', '').replace('/', ''))
                if caracteres_validos >= 3:
                    resultado['codigo_extraido'] = codigo_completo  # Armazenar Id completo limpo
                    break
            if resultado['codigo_extraido']:
                break
        
        # A PARTIR DE AGORA:
        # - NÃO extraímos mais trimestre nem ano letivo do PDF.
        # - Esses campos permanecem None aqui e serão sempre preenchidos
        #   manualmente pelo admin na interface de upload.
        
        # Extrair nome (opcional)
        for padrao in padroes['nome']:
            matches = re.finditer(padrao, texto_normalizado, re.IGNORECASE | re.MULTILINE)
            for match in matches:
                nome_candidato = match.group(1).strip()
                if len(nome_candidato) >= 5 and len(nome_candidato) <= 100:
                    resultado['nome_extraido'] = nome_candidato.title()
                    break
            if resultado['nome_extraido']:
                break
        
        # Extrair turma (opcional)
        for padrao in padroes['turma']:
            matches = re.finditer(padrao, texto_normalizado, re.IGNORECASE | re.MULTILINE)
            for match in matches:
                turma_candidato = match.group(1).strip()
                if len(turma_candidato) >= 2 and len(turma_candidato) <= 20:
                    resultado['turma_extraida'] = turma_candidato.upper()
                    break
            if resultado['turma_extraida']:
                break
        
        # Calcular confiança
        confianca = 0.0
        pontos = 0
        total = 1  # Agora consideramos apenas o Id extraído
        
        if resultado['codigo_extraido']:
            pontos += 1
        
        confianca = pontos / total
        
        # Bonus se nome e turma também foram encontrados
        if resultado['nome_extraido']:
            confianca += 0.1
        if resultado['turma_extraida']:
            confianca += 0.1
        
        confianca = min(confianca, 1.0)
        resultado['confianca'] = confianca
        
        # Se confiança muito baixa, adicionar aviso
        if confianca < 0.5:
            resultado['erros'].append(f"Baixa confiança na extração ({confianca:.0%}). Revisão recomendada.")
        
    except Exception as e:
        logger.error(f"Erro ao extrair dados do PDF {caminho_pdf}: {str(e)}")
        resultado['erros'].append(f"Erro na extração: {str(e)}")
    
    return resultado

