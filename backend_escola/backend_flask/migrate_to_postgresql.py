#!/usr/bin/env python3
"""
Script de migração de dados: SQLite -> PostgreSQL

Uso:
    # 1. Instalar dependências (psycopg2 já vem no requirements.txt)
    # 2. Definir a URL de destino:
    #    PowerShell:  $env:DATABASE_URL = "postgresql://user:pass@host:5432/universidade_db"
    #    Linux/macOS: export DATABASE_URL="postgresql://user:pass@host:5432/universidade_db"
    # 3. Criar o schema no destino:
    #    python migrate_to_postgresql.py --create-schema
    # 4. Copiar os dados:
    #    python migrate_to_postgresql.py

Estratégia:
    - O schema de destino é criado a partir dos MESMOS modelos SQLAlchemy
      (db.create_all), garantindo paridade total com o código da aplicação.
    - Os dados são copiados tabela por tabela, respeitando dependências de
      FK (ordem definida em MODELS).
    - Os IDs originais são preservados (merge), e as sequences do PostgreSQL
      são reposicionadas após a cópia (sync_sequences).
"""
import os
import sys
import argparse
from datetime import datetime

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

load_dotenv()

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
from src.models.email_response import EmailResponse
from src.models.email_settings import EmailSettings
from src.models.theme import Theme
from src.models.system_settings import SystemSettings
from src.models.institution import Institution
from src.models.institution_settings import InstitutionSettings
from src.models.course_document import CourseDocument
from src.models.aluno import Aluno
from src.models.encarregado import Encarregado
from src.models.boletim import Boletim
from src.models.user import User

SQLITE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'database', 'app.db')

# Ordem respeitando FKs (pais antes de filhos)
MODELS = [
    Institution,          # sem FK
    InstitutionSettings,  # FK -> institutions
    SystemSettings,       # sem FK
    Theme,                # sem FK
    Usuario,              # FK -> institutions
    User,                 # sem FK
    EmailSettings,        # sem FK
    Curso,                # FK -> usuarios
    CourseDocument,       # FK -> cursos
    Noticia, Evento, Testemunho, Galeria,  # sem FK (ou opcional -> usuarios)
    Candidatura,          # FK -> cursos
    Documento,            # FK -> candidaturas
    Contato,              # sem FK
    EmailResponse,        # FK -> contatos
    InstitutionalInfo,    # sem FK
    Encarregado,          # sem FK
    Aluno,                # FK -> encarregados
    Boletim,              # FK -> alunos
]


def get_postgres_url():
    url = os.getenv('DATABASE_URL')
    if not url:
        print("ERRO: DATABASE_URL nao definida.")
        print("Exemplo (PowerShell): $env:DATABASE_URL = 'postgresql://user:pass@host:5432/universidade_db'")
        sys.exit(1)
    if url.startswith('postgres://'):
        url = url.replace('postgres://', 'postgresql://', 1)
    return url


def create_schema(pg_engine):
    """Cria todas as tabelas no destino a partir dos modelos."""
    from flask import Flask
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = get_postgres_url()
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    with app.app_context():
        db.create_all()
    print("Schema criado no PostgreSQL (db.create_all).")


def migrate_data():
    sqlite_url = f"sqlite:///{SQLITE_PATH}"
    if not os.path.exists(SQLITE_PATH):
        print(f"ERRO: banco SQLite nao encontrado em: {SQLITE_PATH}")
        sys.exit(1)

    sqlite_engine = create_engine(sqlite_url)
    SessionSrc = sessionmaker(bind=sqlite_engine)
    src = SessionSrc()

    pg_engine = create_engine(get_postgres_url())
    SessionDst = sessionmaker(bind=pg_engine)
    dst = SessionDst()

    from sqlalchemy import inspect as sa_inspect
    src_tables = set(sa_inspect(sqlite_engine).get_table_names())

    print(f"Iniciando migracao: {datetime.now().isoformat()}")
    total = 0
    for model in MODELS:
        table = model.__tablename__
        if table not in src_tables:
            print(f"  - {table}: nao existe no SQLite (modelo legado?) - pulado")
            continue
        try:
            rows = src.query(model).all()
            if not rows:
                print(f"  - {table}: vazio")
                continue
            count = 0
            for row in rows:
                data = {c: getattr(row, c) for c in row.__table__.columns.keys()}
                dst.merge(model(**data))
                count += 1
            dst.commit()
            total += count
            print(f"  + {table}: {count} registro(s)")
        except Exception as e:
            dst.rollback()
            print(f"  X {table}: ERRO - {e}")
            raise

    # Reposiciona sequences do PostgreSQL para refletir os IDs copiados
    inspector = inspect(pg_engine)
    for model in MODELS:
        table = model.__tablename__
        pk = model.__table__.primary_key.columns.keys()
        if not pk:
            continue
        col = model.__table__.columns[pk[0]]
        if not isinstance(col.type.__class__.__name__, str):
            continue
        try:
            seq_name = f"{table}_{pk[0]}_seq"
            if not (inspector.has_table(table) and pg_engine.dialect.has_sequence(pg_engine.connect(), seq_name)):
                pass
            with pg_engine.connect() as conn:
                conn.execute(text(
                    f"SELECT setval('{seq_name}', COALESCE((SELECT MAX({pk[0]}) FROM {table}), 0) + 1, false)"
                ))
        except Exception:
            # Tabela sem sequence (ex.: tabela associativa) — ignora
            pass

    src.close()
    dst.close()
    print(f"Migracao concluida: {total} registro(s) copiado(s) no total.")


def validate():
    """Compara contagens entre origem e destino."""
    sqlite_engine = create_engine(f"sqlite:///{SQLITE_PATH}")
    pg_engine = create_engine(get_postgres_url())
    src_tables = set(inspect(sqlite_engine).get_table_names())
    print("Validacao (origem vs destino):")
    ok = True
    with sqlite_engine.connect() as s, pg_engine.connect() as p:
        for model in MODELS:
            table = model.__tablename__
            try:
                if table not in src_tables:
                    print(f"  [--] {table}: ausente na origem (modelo legado)")
                    continue
                n_src = s.execute(text(f"SELECT COUNT(*) FROM {table}")).scalar()
                n_dst = p.execute(text(f"SELECT COUNT(*) FROM {table}")).scalar()
                status = "OK " if n_src == n_dst else "DIF"
                if n_src != n_dst:
                    ok = False
                print(f"  [{status}] {table}: origem={n_src} destino={n_dst}")
            except Exception as e:
                print(f"  [ER] {table}: {e}")
                ok = False
    print("Validacao concluida sem divergencias." if ok else "ATENCAO: ha divergencias acima.")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description="Migra dados do SQLite para o PostgreSQL")
    parser.add_argument('--create-schema', action='store_true', help='Cria o schema no destino antes de migrar')
    parser.add_argument('--validate-only', action='store_true', help='Apenas compara contagens origem/destino')
    args = parser.parse_args()

    if args.validate_only:
        validate()
    else:
        if args.create_schema:
            create_schema(create_engine(get_postgres_url()))
        migrate_data()
        print()
        validate()
