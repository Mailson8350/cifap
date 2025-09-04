# 🔧 Solução para Problemas do Projeto

## 📋 Problemas Identificados

### 1. **Erros 500 no Backend**
- Todas as APIs (`/api/eventos`, `/api/noticias`, `/api/cursos`) estão retornando erro 500
- Causa: Problemas de relacionamento nos modelos do banco de dados

### 2. **Erro do TinyMCE**
- Erro 404 ao carregar arquivo de idioma português
- Causa: Configuração incorreta do TinyMCE

### 3. **Erros de Linter no HomePage.tsx**
- Conflitos de tipos entre interfaces locais e serviços de API
- Causa: Interfaces não correspondem aos tipos retornados pelo backend

## ✅ Soluções Implementadas

### 1. **Correção dos Modelos do Backend**

#### ✅ Evento Model (`backend_flask/src/models/evento.py`)
```python
# Adicionada relação com Usuario
organizador = db.relationship('Usuario', backref='eventos_organizados')
```

#### ✅ Noticia Model (`backend_flask/src/models/noticia.py`)
```python
# Adicionada relação com Usuario
autor = db.relationship('Usuario', backref='noticias_publicadas')
```

#### ✅ Curso Model (`backend_flask/src/models/curso.py`)
```python
# Adicionada relação com Usuario
coordenador = db.relationship('Usuario', backref='cursos_coordenados')
```

### 2. **Correção do TinyMCE**
```typescript
// Removidas configurações de idioma que causavam erro 404
// language: 'pt_BR',
// language_url: '/tinymce/langs/pt_BR.js',
```

### 3. **Correção do HomePage.tsx**
```typescript
// Usando tipos corretos dos serviços de API
import { courseService, Course as BackendCourse } from '../../lib/api/courseService';
import { newsService, News as BackendNews } from '../../lib/api/newsService';
import { eventService, Event as BackendEvent } from '../../lib/api/eventService';
```

## 🚀 Como Aplicar as Correções

### Passo 1: Resetar o Banco de Dados
```bash
cd backend_flask
python reset_database.py
```

### Passo 2: Reiniciar o Backend
```bash
cd backend_flask
python src/main.py
```

### Passo 3: Testar o Backend
```bash
cd backend_flask
python test_backend.py
```

### Passo 4: Reiniciar o Frontend
```bash
cd frontend/universidade-website
npm run dev
```

## 📊 Resultados Esperados

Após aplicar as correções:

1. **✅ Backend funcionando**
   - APIs retornando status 200
   - Dados sendo carregados corretamente
   - Relacionamentos funcionando

2. **✅ Frontend sem erros**
   - HomePage carregando dados
   - TinyMCE funcionando
   - Dashboard admin funcionando

3. **✅ Dados de exemplo criados**
   - 2 usuários (admin + coordenador)
   - 3 cursos
   - 2 notícias
   - 2 eventos

## 🔍 Verificação

### Teste do Backend
```bash
curl http://localhost:5000/api/eventos
curl http://localhost:5000/api/noticias
curl http://localhost:5000/api/cursos
```

### Teste do Frontend
- Acessar http://localhost:5173
- Verificar se a página inicial carrega
- Verificar se o dashboard admin funciona
- Verificar se não há erros no console

## 📝 Notas Importantes

1. **Banco de dados**: O script `reset_database.py` irá apagar todos os dados existentes
2. **Usuário admin**: Será criado automaticamente (email: admin@universidade.com, senha: admin123)
3. **Relacionamentos**: Agora funcionam corretamente entre Usuario, Evento, Noticia e Curso
4. **TinyMCE**: Funciona em inglês (sem arquivo de idioma português)

## 🆘 Se ainda houver problemas

1. Verificar se o ambiente virtual está ativo
2. Verificar se todas as dependências estão instaladas
3. Verificar logs do backend para erros específicos
4. Verificar se as portas 5000 e 5173 estão livres 