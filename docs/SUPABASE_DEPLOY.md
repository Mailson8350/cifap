# Deploy no Supabase — Guia Completo

Este guia cobre **backend Flask + frontend React + banco PostgreSQL** usando Supabase como banco de dados gerenciado.

> ⚠️ **Importante:** Supabase fornece **apenas o banco PostgreSQL** (e Auth/Storage/APIs extras). O backend Flask e o frontend React **não rodam no Supabase** — eles ficam no Render (ou similar). Este guia conecta as três peças.

---

## 🏗️ Arquitetura

```
┌──────────────────┐         ┌──────────────────┐         ┌──────────────────┐
│  Frontend React  │ ──────▶ │  Backend Flask   │ ──────▶ │    Supabase      │
│  (Render Static  │  HTTP   │  (Render Web     │  SQL    │  (PostgreSQL +   │
│   Site / Vercel) │         │   Service)       │         │   Storage/Auth)  │
└──────────────────┘         └──────────────────┘         └──────────────────┘
```

- **Frontend:** site estático (Vercel, Netlify, Render Static, Cloudflare Pages)
- **Backend:** serviço Python (Render, Railway, Fly.io, PythonAnywhere)
- **Banco:** Supabase PostgreSQL (não pode ficar no SQLite em produção)

---

## 📋 Passo a Passo

### 1. Criar projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) → New project
2. Escolha região (`east-us` ou `sa-east-1` para Brasil)
3. Defina uma senha forte para o banco
4. Aguarde provisionamento (~2 min)

### 2. Criar o schema no Supabase

Duas opções — escolha uma:

**Opção A — SQL Editor (mais fácil):**
1. No dashboard Supabase → **SQL Editor** → New query
2. Cole TODO o conteúdo de `backend_escola/backend_flask/supabase_schema.sql`
3. Clique em **RUN**
4. Confirme: deve aparecer "Success. No rows returned" e 20 tabelas criadas em `public`

**Opção B — psql da sua máquina:**
```bash
# Pegue a Connection String no Supabase:
# Project Settings → Database → Connection string → URI
psql "postgresql://postgres:[SUA-SENHA]@db.[PROJETO].supabase.co:5432/postgres" \
  -f backend_escola/backend_flask/supabase_schema.sql
```

### 3. Migrar os dados do SQLite/Postgres local

O mesmo script usado na migração local funciona para o Supabase:

```powershell
# Windows PowerShell
cd backend_escola/backend_flask

# Use a "Connection Pooling" string (porta 6543) — mais estável em serverless
$env:DATABASE_URL = "postgresql://postgres.[REF]:[SENHA]@aws-0-[REGIAO].pooler.supabase.com:6543/postgres"

python migrate_to_postgresql.py
```

> 💡 **Qual connection string usar?**
> - **Direct connection** (`db.[ref].supabase.co:5432`) — para o backend com gunicorn (pool persistente)
> - **Connection pooler** (`aws-0-[regiao].pooler.supabase.com:6543`) — ideal para funções serverless ou muitos clientes

### 4. Deploy do Backend no Render

1. Push do repositório para GitHub
2. No Render: **New → Web Service** → conecte o repositório
3. Configurações:
   - **Root Directory:** `backend_escola/backend_flask`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn --bind 0.0.0.0:$PORT --timeout 120 src.main:app`
   - **Health Check Path:** `/api/health`
4. Variáveis de ambiente:
   ```
   DATABASE_URL = postgresql://postgres:[SENHA]@db.[REF].supabase.co:5432/postgres
   SECRET_KEY   = [gere uma string aleatória longa]
   PYTHON_VERSION = 3.13.2
   ```
5. Deploy. Verifique: `https://[seu-backend].onrender.com/api/health` deve retornar `{"status":"healthy"}`

### 5. Deploy do Frontend

**Opção A — Vercel (recomendado):**
1. Acesse [vercel.com](https://vercel.com) → Import repository
2. **Root Directory:** `frontend/universidade-website`
3. Framework preset: **Vite** (detecta automaticamente)
4. Build Command: `npm run build` / Output Directory: `dist`
5. Variável de ambiente:
   ```
   VITE_API_URL = https://[seu-backend].onrender.com/api
   ```
6. Deploy

**Opção B — Render Static Site:**
1. **New → Static Site** → mesmo repositório
2. Root Directory: `frontend/universidade-website`
3. Build Command: `npm install && npm run build`
4. Publish Directory: `dist`
5. Adicione rewrite: `/* → /index.html` (SPA routing)
6. Environment: `VITE_API_URL=https://[seu-backend].onrender.com/api`

---

## 🔐 Segurança

### Variáveis que NUNCA vão pro Git
- `DATABASE_URL` (senha do Supabase)
- `SECRET_KEY`
- `SENDER_PASSWORD` (senha de app Gmail)

### Recomendações Supabase
- Em **Project Settings → Database → Network**, restrinja IPs se possível
- Ative **backups automáticos** (plano pago) ou rode `pg_dump` agendado
- Use **Row Level Security (RLS)** se for expor tabelas via API REST do Supabase (não é o caso aqui — o acesso é via backend Flask)

---

## ✅ Checklist Final

- [ ] Projeto Supabase criado
- [ ] `supabase_schema.sql` executado no SQL Editor (20 tabelas)
- [ ] Dados migrados via `migrate_to_postgresql.py`
- [ ] Backend no Render com `DATABASE_URL` do Supabase
- [ ] `/api/health` respondendo OK
- [ ] Frontend no Vercel/Render com `VITE_API_URL` apontando pro backend
- [ ] Login admin funcionando
- [ ] Upload de boletins testado
- [ ] Busca pública de boletins testada
- [ ] `.env` fora do Git (`git status` não deve mostrá-lo)

---

## 🐛 Problemas Comuns

| Erro | Causa | Solução |
|---|---|---|
| `could not connect to server` | IP bloqueado ou senha errada | Confira Connection String e senha no dashboard |
| `too many connections` | Pool esgotado (porta 5432 direta) | Use a connection pooler (porta 6543) |
| CORS error no frontend | Backend não liberou origem | Já está `*`; se restringir, inclua o domínio do front |
| `relation "usuarios" does not exist` | Schema não foi criado | Rode `supabase_schema.sql` |
| Upload grande falha | Limite do Render free (512MB RAM) | Comprima PDFs ou use Supabase Storage |
| Front mostra dados antigos | `VITE_API_URL` errada ou cache | Verifique variável e faça redeploy |

---

## 📞 Próximos passos (pós-deploy)

1. Configurar domínio próprio (apontar DNS para Render/Vercel)
2. Habilitar Supabase Storage para PDFs de boletins (alternativa à pasta `uploads/`)
3. Monitorar logs: Render Dashboard → Logs
4. Backups automáticos semanais
