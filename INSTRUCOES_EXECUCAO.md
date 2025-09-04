# 📋 Instruções para Executar as Correções

## 🎯 Objetivo
Resolver os problemas de erros 500 no backend e erros de linter no frontend.

## ✅ Correções Já Aplicadas

### 1. **Backend - Modelos Corrigidos**
- ✅ `backend_flask/src/models/evento.py` - Adicionada relação com Usuario
- ✅ `backend_flask/src/models/noticia.py` - Adicionada relação com Usuario  
- ✅ `backend_flask/src/models/curso.py` - Adicionada relação com Usuario

### 2. **Frontend - TinyMCE Corrigido**
- ✅ `frontend/universidade-website/src/components/RichTextEditor.tsx` - Removida configuração de idioma

### 3. **Frontend - HomePage.tsx Corrigido**
- ✅ `frontend/universidade-website/src/pages/public/HomePage.tsx` - Tipos corrigidos

## 🚀 Como Executar

### Passo 1: Ativar Ambiente Virtual
```bash
cd backend_flask
.\venv\Scripts\activate
```

### Passo 2: Instalar Dependências (se necessário)
```bash
pip install requests
```

### Passo 3: Iniciar o Backend
```bash
python src/main.py
```

**Aguarde** até ver a mensagem:
```
* Running on http://0.0.0.0:5000
```

### Passo 4: Testar o Backend (em outro terminal)
```bash
cd backend_flask
.\venv\Scripts\activate
python simple_test.py
```

### Passo 5: Iniciar o Frontend (em outro terminal)
```bash
cd frontend/universidade-website
npm run dev
```

## 🔍 Verificação

### ✅ Backend Funcionando
- APIs retornando status 200
- Sem erros 500
- Dados sendo carregados

### ✅ Frontend Funcionando  
- Página inicial carregando
- Dashboard admin funcionando
- Sem erros no console

## 📊 Resultados Esperados

Após executar as correções:

1. **Backend (localhost:5000)**
   - ✅ `/api/eventos` - Status 200
   - ✅ `/api/noticias` - Status 200  
   - ✅ `/api/cursos` - Status 200

2. **Frontend (localhost:5173)**
   - ✅ HomePage carregando dados
   - ✅ Dashboard admin funcionando
   - ✅ TinyMCE sem erros

## 🆘 Se Houver Problemas

### Backend não inicia
```bash
# Verificar se o ambiente virtual está ativo
.\venv\Scripts\activate

# Verificar dependências
pip list

# Tentar iniciar novamente
python src/main.py
```

### Frontend não carrega
```bash
# Verificar se está no diretório correto
cd frontend/universidade-website

# Instalar dependências
npm install

# Iniciar novamente
npm run dev
```

### APIs ainda retornam 500
- Verificar se o backend está rodando na porta 5000
- Verificar logs do backend para erros específicos
- Tentar acessar http://localhost:5000/api/eventos diretamente

## 📝 Notas Importantes

1. **Portas**: Backend na 5000, Frontend na 5173
2. **Ambiente Virtual**: Sempre ativar antes de executar o backend
3. **Terminais**: Usar terminais separados para backend e frontend
4. **Dados**: O banco será criado automaticamente com dados de exemplo

## 🎉 Sucesso!

Se tudo funcionar corretamente:
- ✅ Backend rodando sem erros
- ✅ Frontend carregando dados
- ✅ APIs respondendo corretamente
- ✅ Dashboard admin funcionando 