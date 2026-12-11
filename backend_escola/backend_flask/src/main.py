import os
import sys
import logging
# DON'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory, jsonify
from flask_cors import CORS
from flask_migrate import Migrate
from urllib.parse import quote_plus
from src.database import db

# Configurar logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
from src.routes.usuario import usuario_bp
from src.routes.noticia import noticia_bp
from src.routes.evento import evento_bp
from src.routes.curso import curso_bp
from src.routes.candidatura import candidatura_bp
from src.routes.documento import documento_bp
from src.routes.contato import contato_bp
from src.routes.testemunho import testemunho_bp
from src.routes.galeria import galeria_bp
from src.routes.site_info import site_info_bp
from src.routes.institutional_info import institutional_info_bp
from src.routes.email import email_bp
from src.routes.theme import theme_bp
from src.routes.institution import institution_bp
from src.routes.tenant import tenant_bp
from src.routes.settings import settings_bp
from src.routes.system import system_bp
from src.routes.boletim import boletim_bp

app = Flask(__name__)
# SECRET_KEY vem do ambiente em producao; fallback apenas para desenvolvimento
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'asdf#FGSgvasgf$5$WGT')

# Configurações para upload de arquivos
from src.config import UPLOAD_FOLDER, ALLOWED_EXTENSIONS
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['ALLOWED_EXTENSIONS'] = ALLOWED_EXTENSIONS

# Criar pasta de uploads se não existir
if not os.path.exists(app.config['UPLOAD_FOLDER']):
    os.makedirs(app.config['UPLOAD_FOLDER'])

# Habilitar CORS para todas as rotas com configuração explícita
CORS(app, 
     resources={
         r"/api/*": {
             "origins": "*",
             "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
             "allow_headers": ["Content-Type", "Authorization", "X-User-Email", "X-Institution-Id"],
             "supports_credentials": True
         },
         r"/*": {
             "origins": "*",
             "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
             "allow_headers": ["Content-Type", "Authorization", "X-User-Email", "X-Institution-Id"],
             "supports_credentials": True
         }
     },
     supports_credentials=True)

# Registrar blueprints
app.register_blueprint(usuario_bp)
app.register_blueprint(noticia_bp)
app.register_blueprint(evento_bp)
app.register_blueprint(curso_bp)
app.register_blueprint(candidatura_bp)
app.register_blueprint(documento_bp)
app.register_blueprint(contato_bp, url_prefix='/api')
app.register_blueprint(testemunho_bp)
app.register_blueprint(galeria_bp)
app.register_blueprint(site_info_bp)
app.register_blueprint(institutional_info_bp, url_prefix='/api')
app.register_blueprint(email_bp)
app.register_blueprint(theme_bp)
app.register_blueprint(settings_bp)
app.register_blueprint(institution_bp)
app.register_blueprint(tenant_bp)
app.register_blueprint(system_bp)
app.register_blueprint(boletim_bp, url_prefix='/api')

# Configuração do banco de dados
def get_database_url():
    """Retorna a URL do banco de dados baseado no ambiente.

    Prioridade:
    1. DATABASE_URL (Render, Heroku, Railway, etc.)
    2. Variáveis individuais (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME)
    3. SQLite local (desenvolvimento)
    """
    database_url = os.getenv('DATABASE_URL')
    if database_url:
        # Alguns provedores usam postgres:// em vez de postgresql://
        if database_url.startswith('postgres://'):
            database_url = database_url.replace('postgres://', 'postgresql://', 1)
        return database_url

    db_host = os.getenv('DB_HOST')
    db_user = os.getenv('DB_USER')
    db_password = os.getenv('DB_PASSWORD')
    db_name = os.getenv('DB_NAME')
    db_port = os.getenv('DB_PORT', '5432')

    if all([db_host, db_user, db_password, db_name]):
        return f"postgresql://{db_user}:{quote_plus(db_password)}@{db_host}:{db_port}/{db_name}"

    # Desenvolvimento local: SQLite
    return f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"

app.config['SQLALCHEMY_DATABASE_URI'] = get_database_url()
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Pool de conexões: Supabase free limita ~15 clientes no pooler.
# Configurável via env para produção (Render etc.).
app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
    'pool_size': int(os.getenv('SQLALCHEMY_POOL_SIZE', 5)),
    'max_overflow': int(os.getenv('SQLALCHEMY_POOL_MAX_OVERFLOW', 5)),
    'pool_pre_ping': True,
    'pool_recycle': 1800,
}

db.init_app(app)
migrate = Migrate(app, db)

# Importar todos os modelos para criar as tabelas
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

with app.app_context():
    db.create_all()
    
    # Criar instituição padrão
    default_inst = Institution.query.first()
    if not default_inst:
        default_inst = Institution(
            name='Instituição Padrão',
            acronym='IP',
            contact_email='admin@universidade.com',
            domain='localhost'
        )
        db.session.add(default_inst)
        db.session.commit()

    # Criar usuário admin padrão se não existir
    admin = Usuario.query.filter_by(email='admin@universidade.com').first()
    if not admin:
        admin = Usuario(
            nome='Admin',
            email='admin@universidade.com',
            cargo='superadmin',
            institution_id=default_inst.id
        )
        admin.set_password('admin123')
        db.session.add(admin)
        db.session.commit()

    # Ensure a single SystemSettings row exists
    settings = SystemSettings.query.first()
    if not settings:
        settings = SystemSettings()
        db.session.add(settings)
        db.session.commit()

    # Ensure each institution has settings row
    for inst in Institution.query.all():
        if not InstitutionSettings.query.filter_by(institution_id=inst.id).first():
            db.session.add(InstitutionSettings(institution_id=inst.id))
    db.session.commit()



@app.route('/uploads/<path:filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/api', methods=['GET'])
def api_root():
    return jsonify({'status': 'ok'}), 200

@app.route('/api/health', methods=['GET'])
def api_health():
    return jsonify({'status': 'healthy'}), 200


if __name__ == '__main__':
    # Em producao (Render, Heroku, etc.) o gunicorn e' usado e este bloco nao roda.
    # Aqui o debug=True e aceitavel apenas em desenvolvimento local.
    debug = os.getenv('FLASK_DEBUG', '1') == '1'
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=debug)
