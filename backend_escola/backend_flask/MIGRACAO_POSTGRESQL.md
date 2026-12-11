# Guia Prático: Migração para PostgreSQL

## 📋 Passo a Passo

### 1. Atualizar requirements.txt

Adicionar o driver PostgreSQL:

```txt
# Adicionar esta linha ao requirements.txt
psycopg2-binary>=2.9.0
```

**Ou para MySQL:**
```txt
pymysql>=1.0.0
```

---

### 2. Atualizar main.py

**Substituir esta seção:**
```python
# Configuração do banco de dados
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
```

**Por esta:**
```python
# Configuração do banco de dados
import os
from urllib.parse import quote_plus

def get_database_url():
    """Retorna a URL do banco de dados baseado no ambiente"""
    # Prioridade 1: DATABASE_URL (usado por Render, Heroku, Railway, etc.)
    if os.getenv('DATABASE_URL'):
        database_url = os.getenv('DATABASE_URL')
        # Alguns provedores usam postgres:// em vez de postgresql://
        if database_url.startswith('postgres://'):
            database_url = database_url.replace('postgres://', 'postgresql://', 1)
        return database_url
    
    # Prioridade 2: Variáveis individuais
    db_host = os.getenv('DB_HOST')
    db_user = os.getenv('DB_USER')
    db_password = os.getenv('DB_PASSWORD')
    db_name = os.getenv('DB_NAME')
    db_port = os.getenv('DB_PORT', '5432')
    
    if all([db_host, db_user, db_password, db_name]):
        return f"postgresql://{db_user}:{quote_plus(db_password)}@{db_host}:{db_port}/{db_name}"
    
    # Prioridade 3: SQLite (desenvolvimento local)
    return f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"

app.config['SQLALCHEMY_DATABASE_URI'] = get_database_url()
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
```

---

### 3. Criar arquivo .env (desenvolvimento)

Criar arquivo `.env` na raiz do projeto:

```env
# Desenvolvimento - usar SQLite (não definir DATABASE_URL)
# DATABASE_URL não definido = usa SQLite

# Produção - descomentar e preencher:
# DATABASE_URL=postgresql://user:password@host:5432/dbname
```

**⚠️ IMPORTANTE:** Adicionar `.env` ao `.gitignore`!

---

### 4. Criar arquivo .env.example

Criar arquivo `.env.example` (pode commitar no Git):

```env
# Exemplo de configuração para produção
# Copie este arquivo para .env e preencha com seus dados

# Opção 1: URL completa (recomendado)
DATABASE_URL=postgresql://user:password@host:5432/dbname

# Opção 2: Variáveis individuais
# DB_HOST=your-db-host.com
# DB_PORT=5432
# DB_NAME=universidade_db
# DB_USER=postgres
# DB_PASSWORD=your-secure-password
```

---

### 5. Instalar dependências

```bash
cd backend_escola/backend_flask
pip install -r requirements.txt
```

---

### 6. Criar banco PostgreSQL (exemplo: Render.com)

1. Acessar [render.com](https://render.com)
2. Criar conta (gratuito)
3. Criar novo "PostgreSQL" database
4. Copiar "Internal Database URL" ou "External Database URL"
5. Usar como `DATABASE_URL` nas variáveis de ambiente

---

### 7. Migrar dados do SQLite para PostgreSQL

Criar script `migrate_to_postgresql.py`:

```python
#!/usr/bin/env python3
"""
Script para migrar dados do SQLite para PostgreSQL
"""
import os
import sys
from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import sessionmaker

# Adicionar src ao path
sys.path.insert(0, os.path.dirname(__file__))

from src.database import db
from src.models.usuario import Usuario
from src.models.noticia import Noticia
from src.models.evento import Evento
from src.models.curso import Curso
from src.models.candidatura import Candidatura
from src.models.documento import Documento
from src.models.contato import Contato
from src.models.testemunho import Testemunho
from src.models.galeria import Galeria
from src.models.institutional_info import InstitutionalInfo
# ... importar todos os modelos

def migrate_data():
    """Migrar dados do SQLite para PostgreSQL"""
    
    # Conectar ao SQLite (origem)
    sqlite_path = os.path.join(os.path.dirname(__file__), 'src', 'database', 'app.db')
    sqlite_engine = create_engine(f'sqlite:///{sqlite_path}')
    sqlite_session = sessionmaker(bind=sqlite_engine)()
    
    # Conectar ao PostgreSQL (destino)
    postgres_url = os.getenv('DATABASE_URL')
    if not postgres_url:
        print("❌ DATABASE_URL não definida!")
        print("Defina a variável de ambiente DATABASE_URL com a URL do PostgreSQL")
        return
    
    postgres_engine = create_engine(postgres_url)
    postgres_session = sessionmaker(bind=postgres_engine)()
    
    # Lista de modelos para migrar
    models = [
        (Usuario, 'usuarios'),
        (Noticia, 'noticias'),
        (Evento, 'eventos'),
        (Curso, 'cursos'),
        (Candidatura, 'candidaturas'),
        (Documento, 'documentos'),
        (Contato, 'contatos'),
        (Testemunho, 'testemunhos'),
        (Galeria, 'galeria'),
        (InstitutionalInfo, 'institutional_info'),
        # ... adicionar todos os modelos
    ]
    
    print("🚀 Iniciando migração...")
    
    for model, table_name in models:
        try:
            # Ler dados do SQLite
            records = sqlite_session.query(model).all()
            
            if not records:
                print(f"⏭️  {table_name}: Nenhum registro encontrado")
                continue
            
            # Inserir no PostgreSQL
            count = 0
            for record in records:
                # Criar novo objeto para PostgreSQL
                new_record = model(**{col: getattr(record, col) 
                                    for col in record.__table__.columns.keys()})
                postgres_session.merge(new_record)  # merge evita duplicatas
                count += 1
            
            postgres_session.commit()
            print(f"✅ {table_name}: {count} registros migrados")
            
        except Exception as e:
            postgres_session.rollback()
            print(f"❌ Erro ao migrar {table_name}: {str(e)}")
    
    sqlite_session.close()
    postgres_session.close()
    
    print("\n✅ Migração concluída!")

if __name__ == '__main__':
    migrate_data()
```

**Executar:**
```bash
export DATABASE_URL="postgresql://user:password@host:5432/dbname"
python migrate_to_postgresql.py
```

---

### 8. Usar Flask-Migrate (Recomendado)

Para gerenciar migrações de schema:

```bash
# Instalar
pip install flask-migrate

# Adicionar ao requirements.txt
echo "flask-migrate>=4.0.0" >> requirements.txt
```

**Atualizar main.py:**
```python
from flask_migrate import Migrate

# ... código existente ...

# Inicializar Flask-Migrate
migrate = Migrate(app, db)
```

**Comandos:**
```bash
# Inicializar (apenas uma vez)
flask db init

# Criar migração
flask db migrate -m "Initial migration"

# Aplicar migração
flask db upgrade

# Reverter migração
flask db downgrade
```

---

### 9. Testar Localmente

**Com SQLite (desenvolvimento):**
```bash
# Não definir DATABASE_URL
python src/main.py
```

**Com PostgreSQL (teste local):**
```bash
# Instalar PostgreSQL localmente ou usar Docker
docker run --name postgres-test -e POSTGRES_PASSWORD=test123 -p 5432:5432 -d postgres

# Definir variável de ambiente
export DATABASE_URL="postgresql://postgres:test123@localhost:5432/universidade_db"

# Criar banco
createdb -h localhost -U postgres universidade_db

# Executar aplicação
python src/main.py
```

---

### 10. Deploy em Produção

**Render.com:**
1. Conectar repositório GitHub
2. Adicionar variável de ambiente `DATABASE_URL` (copiar do PostgreSQL criado)
3. Deploy automático

**Railway.app:**
1. Conectar repositório
2. Adicionar serviço PostgreSQL
3. Railway conecta automaticamente via `DATABASE_URL`

**Heroku:**
```bash
# Adicionar addon PostgreSQL
heroku addons:create heroku-postgresql:mini

# DATABASE_URL é definida automaticamente
git push heroku main
```

---

## ✅ Checklist de Migração

- [ ] Adicionar `psycopg2-binary` ao requirements.txt
- [ ] Atualizar main.py com função get_database_url()
- [ ] Criar arquivo .env (não commitar)
- [ ] Criar arquivo .env.example (commitar)
- [ ] Adicionar .env ao .gitignore
- [ ] Instalar dependências
- [ ] Criar banco PostgreSQL no provedor
- [ ] Obter DATABASE_URL
- [ ] Testar conexão localmente
- [ ] Criar script de migração
- [ ] Fazer backup do SQLite
- [ ] Migrar dados
- [ ] Validar dados migrados
- [ ] Configurar variável de ambiente em produção
- [ ] Fazer deploy
- [ ] Testar em produção
- [ ] Configurar backups automáticos

---

## 🔒 Segurança

### ⚠️ NUNCA commitar:
- `.env` (com credenciais)
- `DATABASE_URL` com senha
- Credenciais de banco de dados

### ✅ SEMPRE commitar:
- `.env.example` (sem credenciais)
- `requirements.txt`
- Código de configuração

---

## 📞 Suporte

Se encontrar problemas:

1. **Verificar logs:** `heroku logs --tail` ou logs do Render/Railway
2. **Testar conexão:** Usar `psql` ou cliente PostgreSQL
3. **Validar URL:** Verificar formato da DATABASE_URL
4. **Verificar firewall:** Alguns provedores bloqueiam conexões externas

---

## 🎯 Próximos Passos

Após migração bem-sucedida:

1. ✅ Configurar backups automáticos
2. ✅ Monitorar performance
3. ✅ Configurar índices se necessário
4. ✅ Documentar processo de restore
5. ✅ Treinar equipe

---

**Boa sorte com a migração! 🚀**

