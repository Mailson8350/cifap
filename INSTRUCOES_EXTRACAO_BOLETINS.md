# Instruções: Extração Automática de Dados de Boletins

## 📋 Visão Geral

Esta funcionalidade permite que o administrador faça upload em lote de PDFs de boletins, onde o sistema extrai automaticamente:
- **Código do Aluno**
- **Trimestre**
- **Ano Letivo** (ou usa o informado pelo admin)

Os dados são extraídos automaticamente dos PDFs, mesmo que o nome do arquivo esteja errado.

---

## 🚀 Instalação

### 1. Instalar Dependências

```bash
cd backend_escola/backend_flask
pip install -r requirements.txt
```

As novas dependências incluem:
- `pdfplumber>=0.9.0` - Extração de texto de PDFs
- `PyPDF2>=3.0.0` - Biblioteca alternativa para PDFs

### 2. Executar Migração do Banco de Dados

```bash
python migrate_boletim_extracao.py
```

Este script adiciona os novos campos à tabela `boletins`:
- `codigo_extraido`
- `trimestre_extraido`
- `ano_letivo_extraido`
- `nome_extraido`
- `turma_extraida`
- `dados_extraidos_automaticamente`
- `confianca_extracao`
- `data_extracao`
- `erros_extracao`
- `metodo_extracao`

---

## 📖 Como Usar

### Para Administradores: Upload em Lote

1. **Acesse a página de Gestão de Boletins** no painel administrativo
2. **Clique em "Upload em Lote"** (botão verde)
3. **Selecione múltiplos arquivos PDF** de boletins
4. **Informe o Ano Letivo** (opcional - sistema tentará extrair de cada PDF)
5. **Clique em "Processar Upload em Lote"**

O sistema irá:
- Processar cada PDF
- Extrair automaticamente: Código, Trimestre, Ano Letivo
- Criar registros no banco de dados
- Mostrar relatório de sucessos/avisos/erros

### Para Usuários Públicos: Busca

A busca pública **não mudou** - continua usando os mesmos campos:
- Código do Aluno
- Trimestre (1, 2 ou 3)
- Ano Letivo

O sistema agora busca tanto nos dados extraídos automaticamente quanto nos dados inseridos manualmente (compatibilidade).

---

## 🔍 Como Funciona a Extração

### Padrões de Busca

O sistema procura pelos seguintes padrões nos PDFs:

**Código do Aluno:**
- "Código:", "Cod.:", "Número:", "Nº:", "Matrícula:"
- Padrão genérico: letras seguidas de números (ex: AL001, 001, AL-001)

**Trimestre:**
- "Trimestre:", "Trim.:", "T:"
- "1º Trimestre", "2º Trimestre", "3º Trimestre"
- "T1", "T2", "T3"

**Ano Letivo:**
- "Ano Letivo:", "Ano Lectivo:", "Ano:"
- "2024", "2024/2025"

### Normalização

Os dados são normalizados para comparação:
- Códigos: "AL-001" → "AL001" (remove espaços, hífens)
- Trimestre: "1º Trimestre" → 1
- Ano: "2024/2025" → "2024"

---

## ⚙️ Configuração

### Qualidade da Extração

O sistema calcula uma **confiança** (0.0 a 1.0) baseada em:
- ✅ Código encontrado: +33%
- ✅ Trimestre encontrado: +33%
- ✅ Ano Letivo encontrado: +33%
- ✅ Nome encontrado: +10% (bonus)
- ✅ Turma encontrada: +10% (bonus)

**Recomendações:**
- Confiança ≥ 0.8: Alta confiança, pode usar diretamente
- Confiança 0.5-0.8: Média confiança, revisar recomendado
- Confiança < 0.5: Baixa confiança, revisar obrigatório

---

## 🐛 Solução de Problemas

### PDF não extrai dados

**Possíveis causas:**
1. PDF é uma imagem escaneada (requer OCR - não implementado ainda)
2. PDF está protegido com senha
3. PDF está corrompido
4. Layout do PDF é muito diferente do esperado

**Soluções:**
- Verificar se o PDF contém texto selecionável
- Tentar converter o PDF para texto
- Usar upload manual se a extração falhar

### Dados extraídos incorretos

**Soluções:**
1. Revisar os dados extraídos no relatório
2. Editar manualmente o boletim após upload
3. Reenviar o PDF com nome correto (opcional)

### Busca não encontra boletim

**Verificar:**
1. Se o código está correto (normalização: AL-001 = AL001)
2. Se o trimestre está correto (1, 2 ou 3)
3. Se o ano letivo está correto
4. Se o boletim foi processado com sucesso

---

## 📊 Relatório de Upload em Lote

Após processar, o sistema mostra:

**Resumo:**
- Total processado
- Sucessos (verde)
- Avisos (amarelo) - boletim já existe, dados com baixa confiança
- Erros (vermelho) - falha na extração

**Detalhes:**
- Lista de cada arquivo processado
- Mensagem de status
- Dados extraídos (se disponível)

---

## 🔒 Segurança

- ✅ Validação de tipo de arquivo (apenas PDF)
- ✅ Sanitização de nomes de arquivo
- ✅ Validação de dados extraídos
- ✅ Verificação de duplicatas
- ✅ Logs de processamento

---

## 📝 Notas Técnicas

### Compatibilidade

- ✅ Boletins antigos (dados manuais) continuam funcionando
- ✅ Busca funciona com ambos os tipos de dados
- ✅ Migração não afeta dados existentes

### Performance

- Processamento é síncrono (pode demorar para muitos PDFs)
- Recomendado: máximo 50-100 PDFs por upload
- Para lotes maiores, considere processamento assíncrono (futuro)

### Limitações Atuais

- ❌ OCR para PDFs escaneados (não implementado)
- ❌ Processamento assíncrono (não implementado)
- ❌ Validação automática contra banco de alunos (parcial)

---

## 🎯 Próximas Melhorias

1. **OCR** para PDFs escaneados (Tesseract)
2. **Processamento assíncrono** para lotes grandes
3. **Validação automática** contra banco de alunos
4. **Interface de revisão** de dados extraídos
5. **Machine learning** para melhorar precisão

---

## 📞 Suporte

Em caso de problemas:
1. Verificar logs do backend
2. Verificar relatório de upload em lote
3. Testar com PDFs de exemplo
4. Verificar se migração foi executada

---

**Versão:** 1.0  
**Data:** 2024

