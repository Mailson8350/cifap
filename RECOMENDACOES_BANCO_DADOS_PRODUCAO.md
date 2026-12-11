# Recomendações de Banco de Dados para Hospedagem em Produção

## 📊 Situação Atual

**Banco de Dados Atual:** SQLite  
**Localização:** `src/database/app.db`  
**ORM:** SQLAlchemy (compatível com múltiplos bancos)

---

## ⚠️ Por que não usar SQLite em Produção?

SQLite é excelente para desenvolvimento, mas tem limitações para produção:

1. **Concorrência limitada**: Suporta apenas 1 escritor por vez
2. **Sem servidor**: Não permite conexões remotas
3. **Escalabilidade**: Limitado a um único arquivo
4. **Backup**: Mais complexo em ambientes distribuídos
5. **Performance**: Degrada com muitas conexões simultâneas

---

## 🎯 Recomendações por Cenário

### 🥇 **OPÇÃO 1: PostgreSQL** (RECOMENDADO)

#### ✅ Vantagens
- **Open Source** e gratuito
- **Robusto** e confiável para produção
- **Excelente performance** com grandes volumes
- **Suporte completo** a transações ACID
- **Recursos avançados**: JSON, Full-text search, Arrays
- **Escalabilidade** horizontal e vertical
- **Comunidade ativa** e documentação excelente
- **Compatível** com SQLAlchemy (sem mudanças no código)

#### 📦 Hospedagem Recomendada
1. **Render.com** (PostgreSQL gratuito até 90 dias, depois $7/mês)
2. **Supabase** (PostgreSQL gratuito até 500MB, depois $25/mês)
3. **Railway.app** (PostgreSQL a partir de $5/mês)
4. **AWS RDS** (PostgreSQL a partir de ~$15/mês)
5. **DigitalOcean** (Managed PostgreSQL a partir de $15/mês)
6. **Heroku Postgres** (a partir de $5/mês)

#### 🔧 Configuração
```python
# main.py
import os
from urllib.parse import quote_plus

# PostgreSQL
DATABASE_URL = os.getenv('DATABASE_URL') or \
    f"postgresql://{os.getenv('DB_USER', 'postgres')}:{quote_plus(os.getenv('DB_PASSWORD', ''))}@{os.getenv('DB_HOST', 'localhost')}:{os.getenv('DB_PORT', '5432')}/{os.getenv('DB_NAME', 'universidade_db')}"

app.config['SQLALCHEMY_DATABASE_URI'] = DATABASE_URL
```

#### 📋 Dependências
```txt
# Adicionar ao requirements.txt
psycopg2-binary>=2.9.0
# ou
psycopg2>=2.9.0
```

---

### 🥈 **OPÇÃO 2: MySQL/MariaDB**

#### ✅ Vantagens
- **Muito popular** e amplamente usado
- **Boa performance** para leitura
- **Fácil migração** de SQLite
- **Suporte** em muitos provedores
- **Compatível** com SQLAlchemy

#### ⚠️ Desvantagens
- Menos recursos avançados que PostgreSQL
- Licenciamento MySQL (Oracle) pode ser complexo
- MariaDB é alternativa open source completa

#### 📦 Hospedagem Recomendada
1. **PlanetScale** (MySQL serverless, gratuito até 5GB)
2. **AWS RDS MySQL** (a partir de ~$15/mês)
3. **DigitalOcean Managed MySQL** (a partir de $15/mês)
4. **Railway.app** (MySQL a partir de $5/mês)

#### 🔧 Configuração
```python
# MySQL
DATABASE_URL = f"mysql+pymysql://{os.getenv('DB_USER', 'root')}:{quote_plus(os.getenv('DB_PASSWORD', ''))}@{os.getenv('DB_HOST', 'localhost')}:{os.getenv('DB_PORT', '3306')}/{os.getenv('DB_NAME', 'universidade_db')}?charset=utf8mb4"

app.config['SQLALCHEMY_DATABASE_URI'] = DATABASE_URL
```

#### 📋 Dependências
```txt
# Adicionar ao requirements.txt
pymysql>=1.0.0
# ou
mysql-connector-python>=8.0.0
```

---

### 🥉 **OPÇÃO 3: SQL Server (Azure)**

#### ✅ Vantagens
- **Integração** com ecossistema Microsoft
- **Recursos avançados** de BI
- **Suporte** empresarial robusto

#### ⚠️ Desvantagens
- **Custo** mais alto
- **Menos flexível** que PostgreSQL
- **Dependente** de ecossistema Microsoft

#### 📦 Hospedagem
- **Azure SQL Database** (a partir de ~$5/mês)

---

## 🚀 Recomendação Final: **PostgreSQL**

### Por quê?
1. ✅ **Melhor custo-benefício** para a maioria dos casos
2. ✅ **Open Source** sem restrições
3. ✅ **Recursos avançados** (JSON, Full-text, Arrays)
4. ✅ **Excelente performance** e escalabilidade
5. ✅ **Comunidade ativa** e suporte
6. ✅ **Compatível** com SQLAlchemy (migração fácil)

---

## 📝 Plano de Migração

### Passo 1: Preparar Ambiente
```bash
# Instalar driver PostgreSQL
pip install psycopg2-binary
```

### Passo 2: Atualizar main.py
```python
import os
from urllib.parse import quote_plus

# Detectar ambiente
if os.getenv('DATABASE_URL'):
    # Produção (ex: Render, Heroku)
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
else:
    # Desenvolvimento (SQLite)
    app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"
```

### Passo 3: Migrar Dados
```python
# Script de migração (migrate_to_postgresql.py)
from sqlalchemy import create_engine
import pandas as pd

# Conectar ao SQLite
sqlite_engine = create_engine('sqlite:///src/database/app.db')

# Conectar ao PostgreSQL
postgres_engine = create_engine(os.getenv('DATABASE_URL'))

# Migrar cada tabela
tables = ['usuarios', 'noticias', 'eventos', 'cursos', 'candidaturas', ...]

for table in tables:
    df = pd.read_sql_table(table, sqlite_engine)
    df.to_sql(table, postgres_engine, if_exists='append', index=False)
```

### Passo 4: Usar Flask-Migrate (Recomendado)
```bash
# Instalar
pip install flask-migrate

# Inicializar
flask db init
flask db migrate -m "Initial migration"
flask db upgrade
```

---

## 🔐 Variáveis de Ambiente

### Arquivo `.env` (não commitar no Git)
```env
# Desenvolvimento
DATABASE_URL=sqlite:///src/database/app.db

# Produção
DATABASE_URL=postgresql://user:password@host:5432/dbname
# ou
DB_HOST=your-db-host.com
DB_PORT=5432
DB_NAME=universidade_db
DB_USER=postgres
DB_PASSWORD=your-secure-password
```

### Arquivo `.env.example` (commitar no Git)
```env
# Exemplo de configuração
DATABASE_URL=postgresql://user:password@host:5432/dbname
```

---

## 🏗️ Estrutura Recomendada para Produção

### Opção A: Render.com (Mais Simples)
1. **Backend**: Render Web Service (Flask)
2. **Database**: Render PostgreSQL (gratuito 90 dias)
3. **Frontend**: Vercel/Netlify (estático)

**Custo**: ~$7-15/mês após período gratuito

### Opção B: Railway.app (Tudo em um lugar)
1. **Backend**: Railway (Flask)
2. **Database**: Railway PostgreSQL
3. **Frontend**: Railway (ou Vercel)

**Custo**: ~$10-20/mês

### Opção C: AWS/DigitalOcean (Mais controle)
1. **Backend**: EC2/Droplet
2. **Database**: RDS/Managed PostgreSQL
3. **Frontend**: S3/CloudFront

**Custo**: ~$20-50/mês

---

## 📊 Comparação Rápida

| Recurso | SQLite | PostgreSQL | MySQL | SQL Server |
|---------|--------|------------|-------|------------|
| **Custo** | Grátis | Grátis | Grátis | Pago |
| **Concorrência** | ⚠️ Limitada | ✅ Excelente | ✅ Boa | ✅ Excelente |
| **Escalabilidade** | ⚠️ Baixa | ✅ Alta | ✅ Boa | ✅ Alta |
| **Recursos Avançados** | ⚠️ Básico | ✅ Muitos | ⚠️ Médio | ✅ Muitos |
| **Facilidade de Uso** | ✅ Muito Fácil | ✅ Fácil | ✅ Fácil | ⚠️ Média |
| **Comunidade** | ✅ Grande | ✅ Muito Grande | ✅ Muito Grande | ⚠️ Menor |
| **Recomendado para** | Dev/Test | **Produção** | Produção | Enterprise |

---

## ✅ Checklist de Migração

- [ ] Escolher banco de dados (recomendado: PostgreSQL)
- [ ] Criar instância do banco no provedor
- [ ] Obter string de conexão (DATABASE_URL)
- [ ] Adicionar driver ao requirements.txt
- [ ] Atualizar main.py para usar variável de ambiente
- [ ] Criar script de migração de dados
- [ ] Testar conexão em ambiente de staging
- [ ] Fazer backup do SQLite atual
- [ ] Migrar dados
- [ ] Validar integridade dos dados
- [ ] Atualizar documentação
- [ ] Configurar backups automáticos
- [ ] Monitorar performance

---

## 🎯 Conclusão

**Para hospedagem em produção, recomendo fortemente PostgreSQL** por ser:
- ✅ Open source e gratuito
- ✅ Robusto e confiável
- ✅ Excelente performance
- ✅ Fácil migração do SQLite
- ✅ Suportado por todos os principais provedores
- ✅ Compatível com SQLAlchemy (sem mudanças no código)

**Provedores recomendados para começar:**
1. **Render.com** - Mais simples, PostgreSQL gratuito 90 dias
2. **Railway.app** - Tudo em um lugar, fácil deploy
3. **Supabase** - PostgreSQL com extras (auth, storage)

---

**Próximos Passos:**
1. Escolher PostgreSQL como banco de produção
2. Criar conta em Render/Railway/Supabase
3. Criar instância PostgreSQL
4. Atualizar código para usar variável de ambiente
5. Migrar dados do SQLite para PostgreSQL
6. Testar em ambiente de staging
7. Deploy em produção

