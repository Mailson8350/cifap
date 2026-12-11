# Análise: Extração Automática de Dados de Boletins em Lote

## 🎯 Resumo Executivo

### O que muda?
- **ANTES:** Admin precisa inserir manualmente Código, Trimestre e Ano Letivo ao fazer upload de cada PDF
- **DEPOIS:** Sistema extrai automaticamente esses dados dos PDFs durante upload em lote

### O que NÃO muda?
- ✅ **Busca pública continua igual:** Usuário informa Código, Trimestre e Ano Letivo
- ✅ **Interface de busca não muda:** Mesmos campos, mesma experiência
- ✅ **Funcionalidade de download:** Continua funcionando da mesma forma

### Benefício Principal
- **Admin:** Economiza tempo ao fazer upload em lote sem precisar preencher dados manualmente
- **Sistema:** Dados são extraídos automaticamente, mesmo se nome do arquivo estiver errado
- **Usuário:** Experiência de busca permanece a mesma, mas mais boletins estarão disponíveis

---

## 📋 Visão Geral da Funcionalidade Proposta

### Objetivo
Permitir que o administrador faça upload em lote de PDFs de boletins, onde o sistema:
1. **Extrai automaticamente** dados dos PDFs (Código do Aluno, Trimestre, Ano Letivo)
2. **Associa** esses dados ao PDF, independentemente do nome do arquivo
3. **Permite busca** pelos usuários públicos usando **os mesmos campos** (Código, Trimestre, Ano Letivo)

### Fluxo Proposto

```
┌─────────────────────────────────────────────────────────────┐
│ 1. ADMIN: Upload em Lote de PDFs                           │
│    - Seleciona múltiplos arquivos PDF                      │
│    - Informa Ano Letivo (ou extrai do PDF)                 │
│    - Nomes dos arquivos podem estar errados                │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. SISTEMA: Processamento Automático                        │
│    - Para cada PDF:                                         │
│      a) Extrai texto do PDF                                 │
│      b) Identifica: Código do Aluno, Trimestre             │
│      c) Armazena dados extraídos no banco                  │
│      d) Associa PDF aos dados                              │
│      e) Ano Letivo: do admin ou extraído do PDF            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. USUÁRIO PÚBLICO: Busca                                   │
│    - Informa: Código do Aluno, Trimestre, Ano Letivo       │
│    - Sistema busca nos dados extraídos dos PDFs             │
│    - Compara: Código + Trimestre + Ano Letivo              │
│    - Se corresponder → Download do PDF                      │
└─────────────────────────────────────────────────────────────┘
```

### ⚠️ IMPORTANTE: Campos de Busca

A busca pública **NÃO muda** - continua usando os mesmos campos:
- ✅ **Código do Aluno** (obrigatório)
- ✅ **Trimestre** (obrigatório: 1, 2 ou 3)
- ✅ **Ano Letivo** (obrigatório)

A diferença é que agora esses dados são **extraídos automaticamente dos PDFs** em vez de serem inseridos manualmente pelo admin.

---

## 🔍 Análise Técnica Detalhada

### 1. Extração de Dados dos PDFs

#### 1.1 Desafios Técnicos

**A. Qualidade da Extração de Texto**
- PDFs podem ser:
  - **Texto nativo**: Fácil extração (PyPDF2, pdfplumber)
  - **Imagens escaneadas**: Requer OCR (Tesseract, EasyOCR)
  - **PDFs protegidos**: Podem precisar de senha ou desbloqueio
  - **Layouts complexos**: Tabelas, múltiplas colunas, cabeçalhos/rodapés

**B. Padrões de Dados nos Boletins**
- Formato pode variar entre escolas/anos
- Localização dos dados pode mudar (cabeçalho, corpo, rodapé)
- **Código do Aluno** pode ter formatos diferentes (AL001, 001, AL-001, etc.)
- **Trimestre** pode aparecer como: "1º Trimestre", "T1", "Primeiro Trimestre", "1"
- **Ano Letivo** pode aparecer como: "2024", "2024/2025", "Ano Letivo 2024"

**C. Precisão da Extração**
- **Falsos positivos**: Extrair dados errados
- **Falsos negativos**: Não encontrar dados que existem
- **Ambiguidade**: Múltiplos nomes/códigos no mesmo PDF

#### 1.2 Estratégias de Extração

**Opção A: Regex Patterns (Mais Simples)**
```python
# Exemplo de padrões - FOCAR nos campos de busca
codigo_pattern = r"(?:Código|Cod\.?|Número|Nº)[:\s]+([A-Z0-9\-]+)"
trimestre_pattern = r"(?:Trimestre|T)[:\s]*([123])|([123])(?:º|°)\s*Trimestre"
ano_letivo_pattern = r"(?:Ano\s+Letivo|Ano\s+Lectivo|Ano)[:\s]+(\d{4})"
```

**Vantagens:**
- ✅ Rápido
- ✅ Não requer dependências pesadas
- ✅ Funciona bem para PDFs com texto nativo

**Desvantagens:**
- ❌ Frágil a mudanças de layout
- ❌ Pode falhar com OCR de baixa qualidade
- ❌ Requer manutenção de padrões

**Opção B: OCR + NLP (Mais Robusto)**
```python
# Usar OCR para imagens escaneadas
# Usar NLP para entender contexto
# Usar machine learning para identificar campos
```

**Vantagens:**
- ✅ Funciona com PDFs escaneados
- ✅ Mais flexível a variações
- ✅ Pode aprender padrões

**Desvantagens:**
- ❌ Mais lento
- ❌ Requer mais dependências
- ❌ Mais complexo de implementar

**Opção C: Híbrida (Recomendada)**
```python
# 1. Tentar extração de texto nativo primeiro
# 2. Se falhar ou qualidade baixa → usar OCR
# 3. Usar regex + validação para extrair dados
# 4. Validar dados extraídos contra banco de alunos
```

#### 1.3 Dados a Extrair dos PDFs

**Campos Obrigatórios (para busca):**
1. **Código do Aluno** - essencial para busca
2. **Trimestre** - essencial para busca
3. **Ano Letivo** - essencial para busca (pode ser informado pelo admin no upload)

**Campos Opcionais (para validação):**
- Nome do Aluno - pode ajudar a validar correspondência
- Turma - pode ajudar a validar correspondência

#### 1.4 Bibliotecas Python Recomendadas

| Biblioteca | Uso | Vantagens |
|------------|-----|-----------|
| `pdfplumber` | Extração de texto nativo | Melhor para tabelas, preserva layout |
| `PyPDF2` | Extração básica | Leve, rápido |
| `pytesseract` | OCR para imagens | Open source, bem documentado |
| `easyocr` | OCR alternativo | Suporta múltiplos idiomas |
| `pdf2image` | Converter PDF para imagem | Necessário antes do OCR |

---

### 2. Estrutura de Dados

#### 2.1 Modificações no Modelo `Boletim`

**Campos Adicionais Necessários:**

```python
class Boletim(db.Model):
    # ... campos existentes (codigo_aluno, trimestre, ano_letivo) ...
    
    # Dados extraídos do PDF (usados para busca)
    codigo_extraido = db.Column(db.String(50), nullable=True)  # Código encontrado no PDF
    trimestre_extraido = db.Column(db.Integer, nullable=True)  # Trimestre encontrado no PDF
    ano_letivo_extraido = db.Column(db.String(10), nullable=True)  # Ano encontrado no PDF
    
    # Dados adicionais extraídos (opcional, para validação)
    nome_extraido = db.Column(db.String(200), nullable=True)  # Nome encontrado no PDF (validação)
    turma_extraida = db.Column(db.String(50), nullable=True)  # Turma encontrada no PDF (validação)
    
    # Metadados da extração
    dados_extraidos_automaticamente = db.Column(db.Boolean, default=False)
    confianca_extracao = db.Column(db.Float, nullable=True)  # 0.0 a 1.0
    data_extracao = db.Column(db.DateTime, nullable=True)
    erros_extracao = db.Column(db.Text, nullable=True)  # Log de erros
    
    # Índices para busca (campos usados na busca pública)
    __table_args__ = (
        db.Index('idx_boletim_codigo_extraido', 'codigo_extraido'),
        db.Index('idx_boletim_trimestre_extraido', 'trimestre_extraido'),
        db.Index('idx_boletim_ano_extraido', 'ano_letivo_extraido'),
        # Índice composto para busca rápida
        db.Index('idx_boletim_busca_extraido', 'codigo_extraido', 'trimestre_extraido', 'ano_letivo_extraido'),
    )
```

**Relação com Dados Manuais:**
- Se admin preencher manualmente → usar dados manuais
- Se extrair automaticamente → usar dados extraídos
- Permitir correção manual dos dados extraídos

#### 2.2 Tabela de Log de Extração (Opcional)

```python
class BoletimExtracaoLog(db.Model):
    """Log de tentativas de extração"""
    id = db.Column(db.Integer, primary_key=True)
    boletim_id = db.Column(db.Integer, db.ForeignKey('boletins.id'))
    tentativa = db.Column(db.Integer)  # Número da tentativa
    texto_extraido = db.Column(db.Text)  # Texto completo extraído
    dados_encontrados = db.Column(db.JSON)  # Dados encontrados
    confianca = db.Column(db.Float)
    metodo_usado = db.Column(db.String(50))  # 'texto_nativo', 'ocr', etc.
    data_tentativa = db.Column(db.DateTime, default=datetime.utcnow)
```

---

### 3. Processamento em Lote

#### 3.1 Fluxo de Upload em Lote

```
POST /admin/boletins/upload-lote
Content-Type: multipart/form-data

files: [PDF1, PDF2, PDF3, ...]
ano_letivo: "2024"  # Obrigatório ou extrair do PDF
```

**Processo:**
1. Admin informa **Ano Letivo** (ou sistema tenta extrair de cada PDF)
2. Para cada PDF:
   - Extrai **Código do Aluno** e **Trimestre**
   - Usa **Ano Letivo** informado ou extraído
   - Armazena esses 3 campos (Código, Trimestre, Ano Letivo)
3. Esses dados são usados na busca pública

**Processamento:**
1. Receber múltiplos arquivos
2. Para cada arquivo:
   - Salvar temporariamente
   - Extrair dados
   - Validar dados
   - Criar registro no banco
   - Mover para pasta permanente
3. Retornar relatório de sucessos/falhas

#### 3.2 Processamento Assíncrono (Recomendado)

**Problema:** Upload em lote pode demorar muito tempo

**Solução:** Processar em background

```python
# Opção 1: Threading (simples)
# Opção 2: Celery + Redis (produção)
# Opção 3: Queue simples com threading
```

**Fluxo Assíncrono:**
```
1. Admin faz upload → Retorna job_id imediatamente
2. Sistema processa em background
3. Admin pode consultar status: GET /admin/boletins/upload-lote/{job_id}
4. Quando completo, retorna relatório
```

---

### 4. Busca e Correspondência

#### 4.1 Algoritmo de Busca

**⚠️ IMPORTANTE:** A busca pública usa os mesmos campos: **Código, Trimestre, Ano Letivo**

**Busca Exata (Rápida - Recomendada):**
```python
def buscar_boletim_publico(codigo_aluno, trimestre, ano_letivo):
    """
    Busca boletim usando os dados extraídos do PDF
    Compara com os dados informados pelo usuário público
    """
    # Normalizar dados de entrada
    codigo_normalizado = normalizar_codigo(codigo_aluno)
    trimestre_int = int(trimestre)
    ano_normalizado = str(ano_letivo).strip()
    
    # Buscar usando dados extraídos OU dados manuais
    boletim = Boletim.query.filter(
        db.or_(
            # Dados extraídos automaticamente
            db.and_(
                Boletim.codigo_extraido == codigo_normalizado,
                Boletim.trimestre_extraido == trimestre_int,
                Boletim.ano_letivo_extraido == ano_normalizado
            ),
            # Dados inseridos manualmente (fallback)
            db.and_(
                Boletim.codigo_aluno == codigo_normalizado,
                Boletim.trimestre == trimestre_int,
                Boletim.ano_letivo == ano_normalizado
            )
        )
    ).first()
    
    return boletim
```

**Busca com Normalização (Mais Flexível):**
```python
def buscar_boletim_com_normalizacao(codigo_aluno, trimestre, ano_letivo):
    """
    Busca com normalização para lidar com variações
    Ex: "AL-001" vs "AL001" vs "al001"
    """
    codigo_normalizado = normalizar_codigo(codigo_aluno)
    trimestre_int = int(trimestre)
    ano_normalizado = str(ano_letivo).strip()
    
    # Buscar todos os boletins do trimestre e ano
    boletins = Boletim.query.filter(
        db.or_(
            Boletim.trimestre_extraido == trimestre_int,
            Boletim.trimestre == trimestre_int
        ),
        db.or_(
            Boletim.ano_letivo_extraido == ano_normalizado,
            Boletim.ano_letivo == ano_normalizado
        )
    ).all()
    
    # Comparar códigos com normalização
    for boletim in boletins:
        codigo_boletim = normalizar_codigo(
            boletim.codigo_extraido or boletim.codigo_aluno
        )
        if codigo_boletim == codigo_normalizado:
            return boletim
    
    return None
```

**Busca Fuzzy (Para casos de erro de extração):**
```python
def buscar_boletim_fuzzy(codigo_aluno, trimestre, ano_letivo):
    """
    Busca fuzzy quando busca exata falha
    Útil se a extração teve pequenos erros
    """
    codigo_normalizado = normalizar_codigo(codigo_aluno)
    trimestre_int = int(trimestre)
    ano_normalizado = str(ano_letivo).strip()
    
    boletins = Boletim.query.filter(
        db.or_(
            Boletim.trimestre_extraido == trimestre_int,
            Boletim.trimestre == trimestre_int
        ),
        db.or_(
            Boletim.ano_letivo_extraido == ano_normalizado,
            Boletim.ano_letivo == ano_normalizado
        )
    ).all()
    
    from difflib import SequenceMatcher
    
    matches = []
    for boletim in boletins:
        codigo_boletim = normalizar_codigo(
            boletim.codigo_extraido or boletim.codigo_aluno
        )
        similaridade = SequenceMatcher(None, codigo_normalizado, codigo_boletim).ratio()
        
        if similaridade >= 0.9:  # 90% de similaridade
            matches.append((boletim, similaridade))
    
    # Retornar o mais similar
    if matches:
        return max(matches, key=lambda x: x[1])[0]
    
    return None
```

#### 4.2 Validação de Correspondência

**Critérios de Correspondência (Campos de Busca):**
1. **Código do Aluno** - deve corresponder (com normalização)
2. **Trimestre** - deve corresponder exatamente (1, 2 ou 3)
3. **Ano Letivo** - deve corresponder exatamente

**Normalização de Dados:**
```python
def normalizar_codigo(codigo):
    """
    Normaliza código do aluno para comparação
    Remove espaços, hífens, converte para maiúsculas
    Ex: "AL-001" -> "AL001", "al 001" -> "AL001"
    """
    if not codigo:
        return ""
    codigo = str(codigo).strip()
    codigo = codigo.replace(' ', '').replace('-', '').replace('_', '')
    return codigo.upper()

def normalizar_trimestre(trimestre):
    """
    Normaliza trimestre para comparação
    Aceita: 1, 2, 3, "1", "T1", "1º Trimestre"
    Retorna: 1, 2 ou 3
    """
    if isinstance(trimestre, int):
        return trimestre if trimestre in [1, 2, 3] else None
    
    trimestre_str = str(trimestre).strip().upper()
    # Extrair número do trimestre
    import re
    match = re.search(r'([123])', trimestre_str)
    if match:
        return int(match.group(1))
    return None

def normalizar_ano_letivo(ano):
    """
    Normaliza ano letivo para comparação
    Aceita: "2024", "2024/2025", "Ano Letivo 2024"
    Retorna: "2024" (primeiro ano do período)
    """
    if not ano:
        return None
    ano_str = str(ano).strip()
    # Extrair primeiro ano (ex: "2024/2025" -> "2024")
    import re
    match = re.search(r'(\d{4})', ano_str)
    if match:
        return match.group(1)
    return ano_str
```

---

### 5. Interface do Usuário

#### 5.1 Página Admin: Upload em Lote

**Funcionalidades:**
- ✅ Seleção múltipla de arquivos
- ✅ Preview dos arquivos selecionados
- ✅ Barra de progresso do processamento
- ✅ Relatório de resultados:
  - ✅ Sucessos (verde)
  - ⚠️ Avisos (amarelo) - dados extraídos com baixa confiança
  - ❌ Erros (vermelho) - falha na extração
- ✅ Opção de revisar/corrigir dados extraídos
- ✅ Opção de reprocessar PDFs com falha

**Layout Sugerido:**
```
┌─────────────────────────────────────────────────┐
│ Upload em Lote de Boletins                      │
├─────────────────────────────────────────────────┤
│ [Selecionar Arquivos] ou [Arrastar e Soltar]   │
│                                                 │
│ Arquivos Selecionados:                          │
│ ☑ boletim1.pdf                                  │
│ ☑ boletim2.pdf                                  │
│ ☑ boletim3.pdf                                  │
│                                                 │
│ [Processar Upload]                              │
│                                                 │
│ Progresso: ████████░░░░░░░░ 50%                │
│                                                 │
│ Resultados:                                      │
│ ✅ 10 processados com sucesso                   │
│ ⚠️ 2 com avisos (revisar dados)                │
│ ❌ 1 com erro                                    │
└─────────────────────────────────────────────────┘
```

#### 5.2 Página Pública: Busca (Mantém Mesmos Campos)

**⚠️ IMPORTANTE:** A interface de busca pública **NÃO muda** - continua usando:
- ✅ **Código do Aluno** (obrigatório)
- ✅ **Trimestre** (obrigatório: 1, 2 ou 3)
- ✅ **Ano Letivo** (obrigatório)

**O que muda internamente:**
- Sistema agora busca nos dados **extraídos automaticamente** dos PDFs
- Se não encontrar nos dados extraídos, busca nos dados manuais (fallback)
- Busca mais robusta com normalização de dados

**Melhorias (opcionais):**
- Validação em tempo real do código
- Mensagens mais claras quando não encontra
- Sugestões se houver resultados similares (futuro)

---

### 6. Tratamento de Erros e Casos Especiais

#### 6.1 Cenários de Erro

**A. PDF não pode ser lido**
- PDF corrompido
- PDF protegido com senha
- Formato não suportado

**Solução:** 
- Retornar erro específico
- Permitir reprocessamento
- Opção de upload manual

**B. Dados não encontrados no PDF**
- PDF não contém os campos esperados
- Layout muito diferente
- Texto ilegível (OCR falhou)

**Solução:**
- Marcar como "requer revisão manual"
- Permitir preenchimento manual
- Sugerir padrões alternativos

**C. Dados ambíguos**
- Múltiplos nomes/códigos no PDF
- Dados conflitantes

**Solução:**
- Usar dados com maior confiança
- Marcar para revisão
- Permitir seleção manual

**D. Dados extraídos não correspondem ao banco**
- Código não existe no banco de alunos
- Nome não corresponde ao código

**Solução:**
- Avisar mas permitir salvar
- Sugerir correções
- Opção de criar aluno automaticamente (se configurado)

#### 6.2 Validação e Confiança

**Sistema de Confiança:**
```python
def calcular_confianca(dados_extraidos):
    confianca = 1.0
    
    # Reduzir confiança se dados não correspondem ao banco
    if not validar_codigo_existe(dados_extraidos['codigo']):
        confianca *= 0.7
    
    # Reduzir confiança se usado OCR (menos preciso)
    if dados_extraidos['metodo'] == 'ocr':
        confianca *= 0.9
    
    # Reduzir confiança se dados incompletos
    if not todos_campos_presentes(dados_extraidos):
        confianca *= 0.8
    
    return confianca
```

---

### 7. Segurança e Privacidade

#### 7.1 Considerações de Segurança

**A. Validação de Upload**
- ✅ Verificar tipo MIME real (não apenas extensão)
- ✅ Limitar tamanho dos arquivos
- ✅ Escanear por malware (opcional)
- ✅ Validar estrutura do PDF

**B. Proteção de Dados**
- ✅ PDFs contêm informações sensíveis
- ✅ Armazenar em local seguro
- ✅ Controlar acesso aos PDFs
- ✅ Logs de acesso

**C. Busca Pública**
- ✅ Não expor dados de outros alunos
- ✅ Validar correspondência antes de permitir download
- ✅ Rate limiting na busca
- ✅ Logs de tentativas de acesso

#### 7.2 Privacidade

**LGPD/GDPR:**
- ✅ Dados extraídos são dados pessoais
- ✅ Permitir exclusão/anonymização
- ✅ Logs de processamento
- ✅ Consentimento (se aplicável)

---

### 8. Performance e Escalabilidade

#### 8.1 Otimizações

**A. Processamento em Lote**
- Processar múltiplos PDFs em paralelo
- Usar pool de threads/workers
- Limitar recursos por processamento

**B. Cache**
- Cachear resultados de extração
- Cachear buscas frequentes
- Invalidar cache quando necessário

**C. Índices de Banco**
- Índices nos campos de busca
- Índices compostos para queries complexas

#### 8.2 Limites

**Recomendações:**
- Máximo 50-100 PDFs por upload em lote
- Timeout de 30-60 segundos por PDF
- Processamento assíncrono para lotes grandes
- Queue system para produção

---

### 9. Implementação em Fases

#### Fase 1: MVP (Mínimo Viável)
- ✅ Upload em lote básico
- ✅ Extração simples com regex (Código e Trimestre)
- ✅ Armazenar dados extraídos no banco
- ✅ **Modificar rota de busca pública** para usar dados extraídos
- ✅ Manter compatibilidade com dados manuais (fallback)

#### Fase 2: Melhorias
- ✅ OCR para PDFs escaneados
- ✅ Busca fuzzy
- ✅ Interface de revisão/correção
- ✅ Relatórios de processamento

#### Fase 3: Avançado
- ✅ Machine learning para melhorar extração
- ✅ Processamento assíncrono
- ✅ Dashboard de estatísticas
- ✅ Validação automática contra banco

---

### 10. Dependências Necessárias

```txt
# requirements.txt - Adicionar:

# Extração de PDF
pdfplumber>=0.9.0
PyPDF2>=3.0.0

# OCR (opcional, mas recomendado)
pytesseract>=0.3.10
pdf2image>=1.16.0
Pillow>=10.0.0

# Processamento de texto
python-Levenshtein>=0.21.0  # Para busca fuzzy
unidecode>=1.3.7  # Normalização de texto

# Processamento assíncrono (opcional)
celery>=5.3.0
redis>=5.0.0
```

**Nota:** Tesseract precisa ser instalado separadamente no sistema.

---

### 11. Testes Recomendados

#### 11.1 Testes Unitários
- Extração de dados de PDFs de exemplo
- Normalização de strings
- Cálculo de similaridade
- Validação de dados

#### 11.2 Testes de Integração
- Upload em lote completo
- Busca e correspondência
- Tratamento de erros

#### 11.3 Testes de Performance
- Tempo de processamento por PDF
- Throughput de upload em lote
- Tempo de resposta de busca

---

### 12. Riscos e Mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|-------|---------|---------------|-----------|
| Extração falha em muitos PDFs | Alto | Média | Permitir revisão/correção manual |
| Performance lenta em lotes grandes | Médio | Alta | Processamento assíncrono |
| Dados extraídos incorretos | Alto | Média | Validação + revisão manual |
| PDFs protegidos/corrompidos | Médio | Baixa | Validação prévia + tratamento de erro |
| Busca retorna resultados errados | Alto | Baixa | Validação rigorosa + confiança |

---

## ✅ Recomendações Finais

### Prioridade Alta
1. ✅ Implementar extração básica com regex (Código e Trimestre)
2. ✅ Adicionar campos de dados extraídos ao modelo (`codigo_extraido`, `trimestre_extraido`, `ano_letivo_extraido`)
3. ✅ Criar endpoint de upload em lote (`POST /admin/boletins/upload-lote`)
4. ✅ **Modificar busca pública** para usar dados extraídos (além dos manuais)
5. ✅ Interface de revisão/correção manual dos dados extraídos
6. ✅ Normalização de dados para busca flexível

### Prioridade Média
1. ⚠️ Adicionar OCR para PDFs escaneados
2. ⚠️ Implementar busca fuzzy
3. ⚠️ Sistema de confiança/validação
4. ⚠️ Relatórios de processamento

### Prioridade Baixa
1. 🔄 Machine learning para melhorar extração
2. 🔄 Processamento assíncrono avançado
3. 🔄 Dashboard de estatísticas

---

## 🔧 Modificação da Busca Pública (Detalhamento Técnico)

### Rota Atual: `/boletim/consultar`

**Código Atual (linhas 64-69):**
```python
# Busca o boletim
boletim = Boletim.query.filter_by(
    codigo_aluno=codigo_aluno,
    trimestre=trimestre,
    ano_letivo=str(ano_letivo)
).first()
```

### Código Modificado (com dados extraídos):

```python
def normalizar_codigo(codigo):
    """Normaliza código para comparação"""
    if not codigo:
        return ""
    return str(codigo).strip().replace(' ', '').replace('-', '').replace('_', '').upper()

# Normalizar dados de entrada
codigo_normalizado = normalizar_codigo(codigo_aluno)
trimestre_int = int(trimestre)
ano_normalizado = str(ano_letivo).strip()

# Buscar usando dados extraídos OU dados manuais (fallback)
boletim = Boletim.query.filter(
    db.or_(
        # Dados extraídos automaticamente do PDF
        db.and_(
            Boletim.codigo_extraido == codigo_normalizado,
            Boletim.trimestre_extraido == trimestre_int,
            Boletim.ano_letivo_extraido == ano_normalizado
        ),
        # Dados inseridos manualmente (compatibilidade com sistema antigo)
        db.and_(
            Boletim.codigo_aluno == codigo_normalizado,
            Boletim.trimestre == trimestre_int,
            Boletim.ano_letivo == ano_normalizado
        )
    )
).first()
```

### Vantagens desta Abordagem:

1. ✅ **Compatibilidade:** Boletins antigos (dados manuais) continuam funcionando
2. ✅ **Flexibilidade:** Busca em ambos os tipos de dados
3. ✅ **Normalização:** Aceita variações de formato (AL-001 vs AL001)
4. ✅ **Transparente:** Usuário público não percebe diferença

### Mesma Modificação em `/boletim/download`

A rota de download também precisa ser modificada da mesma forma para manter consistência.

---

## 📝 Próximos Passos

1. **Revisar esta análise** com a equipe
2. **Definir padrões** dos boletins (obter exemplos reais)
3. **Criar protótipo** de extração com 2-3 PDFs de exemplo
4. **Validar precisão** da extração antes de implementar
5. **Implementar em fases** conforme prioridades

---

**Data da Análise:** 2024
**Versão:** 1.1 (Atualizada com esclarecimento sobre busca pública)

