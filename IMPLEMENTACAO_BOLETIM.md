# Implementação do Sistema de Consulta e Download de Boletins

## 📋 Resumo

Sistema completo para que encarregados consultem e baixem boletins escolares usando:
- **Código do aluno**
- **Trimestre** (1, 2 ou 3)
- **Ano letivo**

## 🎯 Funcionalidades Implementadas

### Backend (Flask)

1. **Modelos de Banco de Dados:**
   - `Aluno` - Armazena informações dos alunos
   - `Encarregado` - Armazena informações dos responsáveis
   - `Boletim` - Armazena referências aos PDFs dos boletins

2. **Rotas API:**
   - `POST /api/boletim/consultar` - Consulta se o boletim existe
   - `POST /api/boletim/download` - Faz download do PDF
   - `POST /api/boletim/validar-aluno` - Valida código do aluno

### Frontend (React/TypeScript)

1. **Página Pública:** `/boletim`
   - Interface simples e intuitiva
   - Formulário com 3 campos: código, trimestre, ano
   - Botão "Consultar" para verificar disponibilidade
   - Botão "Baixar PDF do Boletim" quando encontrado
   - Mensagens de erro claras quando não encontrado

## 📁 Arquivos Criados/Modificados

### Backend

**Novos Modelos:**
- `backend_escola/backend_flask/src/models/aluno.py`
- `backend_escola/backend_flask/src/models/encarregado.py`
- `backend_escola/backend_flask/src/models/boletim.py`

**Nova Rota:**
- `backend_escola/backend_flask/src/routes/boletim.py`

**Modificações:**
- `backend_escola/backend_flask/src/main.py` - Registro do blueprint e import dos modelos

**Scripts Auxiliares:**
- `backend_escola/backend_flask/create_sample_boletim.py` - Cria dados de exemplo

### Frontend

**Novo Serviço:**
- `frontend/universidade-website/src/lib/api/boletimService.ts`

**Nova Página:**
- `frontend/universidade-website/src/pages/public/BoletimPage.tsx`

**Modificações:**
- `frontend/universidade-website/src/App.tsx` - Adicionada rota `/boletim`
- `frontend/universidade-website/src/lib/api/index.ts` - Export do boletimService

## 🚀 Como Usar

### 1. Configurar o Banco de Dados

Execute o script para criar as tabelas e dados de exemplo:

```bash
cd backend_escola/backend_flask
python create_sample_boletim.py
```

### 2. Criar Pasta para PDFs

```bash
mkdir -p backend_escola/backend_flask/src/uploads/boletins
```

### 3. Adicionar PDFs

Coloque os PDFs dos boletins na pasta `uploads/boletins` com o formato:
- `{codigo_aluno}_T{trimestre}_{ano_letivo}.pdf`
- Exemplo: `AL001_T1_2024.pdf`

### 4. Registrar Boletins no Banco

Você pode usar o script `create_sample_boletim.py` ou criar manualmente via admin.

**Estrutura do registro:**
```python
boletim = Boletim(
    codigo_aluno='AL001',
    trimestre=1,
    ano_letivo='2024',
    caminho_pdf='boletins/AL001_T1_2024.pdf',  # Relativo à pasta uploads
    aluno_id=1  # ID do aluno (opcional)
)
```

## 🔒 Segurança

- ✅ Validação de código do aluno
- ✅ Verificação de existência do arquivo
- ✅ Validação de trimestre (1, 2 ou 3)
- ✅ Mensagens de erro claras
- ⚠️ **Futuro:** Autenticação de encarregado para garantir que só baixe boletins dos próprios filhos

## 📝 Estrutura do Banco

### Tabela: `alunos`
```sql
- id (PK)
- codigo (UNIQUE, INDEX)
- nome
- data_nascimento
- turma
- ano_letivo_atual
- encarregado_id (FK)
- ativo
- data_criacao
```

### Tabela: `encarregados`
```sql
- id (PK)
- nome
- email (UNIQUE)
- telefone
- senha (hash)
- ativo
- data_criacao
```

### Tabela: `boletins`
```sql
- id (PK)
- codigo_aluno (INDEX)
- trimestre
- ano_letivo (INDEX)
- caminho_pdf
- aluno_id (FK)
- data_geracao
- data_atualizacao
- INDEX composto: (codigo_aluno, trimestre, ano_letivo)
```

## 🎨 Interface do Usuário

A página `/boletim` oferece:

1. **Formulário Simples:**
   - Campo de código do aluno
   - Seleção de trimestre (dropdown)
   - Seleção de ano letivo (dropdown com últimos 5 anos)

2. **Feedback Visual:**
   - ✅ Sucesso: Card verde com informações do aluno e botão de download
   - ⚠️ Não encontrado: Card amarelo com mensagem
   - ❌ Erro: Card vermelho com detalhes do erro

3. **Botão de Download:**
   - Aparece apenas quando o boletim é encontrado
   - Faz download direto do PDF
   - Nome do arquivo: `boletim_{codigo}_T{trimestre}_{ano}.pdf`

## 🔄 Fluxo Completo

1. **Encarregado acessa** `/boletim`
2. **Preenche** código, trimestre e ano
3. **Clica em "Consultar"**
4. **Sistema valida** e busca no banco
5. **Se encontrado:**
   - Mostra informações do aluno
   - Exibe botão "Baixar PDF do Boletim"
6. **Ao clicar em baixar:**
   - Sistema valida novamente
   - Verifica existência do arquivo
   - Faz download do PDF

## 🛠️ Próximos Passos (Opcional)

1. **Autenticação de Encarregado:**
   - Login para encarregados
   - Validação de que o aluno pertence ao encarregado logado

2. **Geração Automática de PDFs:**
   - Sistema para gerar PDFs automaticamente a partir das notas
   - Integração com sistema de avaliações

3. **Histórico:**
   - Página para ver todos os boletins de um aluno
   - Filtros por ano e trimestre

4. **Notificações:**
   - Email quando novo boletim é disponibilizado
   - SMS de aviso

## ✅ Testes

Para testar a funcionalidade:

1. Execute o backend:
```bash
cd backend_escola/backend_flask
python src/main.py
```

2. Execute o frontend:
```bash
cd frontend/universidade-website
npm run dev
```

3. Acesse: `http://localhost:5173/boletim`

4. Use os dados de exemplo:
   - Código: `AL001`
   - Trimestre: `1`
   - Ano: `2024`

## 📞 Suporte

Em caso de problemas:
- Verifique se as tabelas foram criadas no banco
- Confirme que os PDFs estão na pasta correta
- Verifique os logs do backend para erros
- Confirme que o caminho_pdf no banco está correto

