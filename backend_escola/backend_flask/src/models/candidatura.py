from datetime import datetime
import uuid
from src.database import db

class Candidatura(db.Model):
    __tablename__ = 'candidaturas'
    
    id = db.Column(db.Integer, primary_key=True)
    nome_candidato = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), nullable=False)
    telefone = db.Column(db.String(20))
    curso_id = db.Column(db.Integer, db.ForeignKey('cursos.id'))
    # Ampliado de String(14): na prática armazena nome de arquivo do documento enviado
    documento_cpf = db.Column(db.String(255), nullable=False)
    codigo_candidatura = db.Column(db.String(10), unique=True, nullable=False)
    status = db.Column(db.Enum('pendente', 'em_analise', 'aprovada', 'rejeitada', name='status_candidatura'), default='pendente')
    data_candidatura = db.Column(db.DateTime, default=datetime.utcnow)
    observacoes = db.Column(db.Text)
    
    # Relacionamentos
    documentos = db.relationship('Documento', backref='candidatura', lazy=True)
    curso = db.relationship('Curso', backref='candidaturas', lazy=True)
    
    def __init__(self, **kwargs):
        super(Candidatura, self).__init__(**kwargs)
        if not self.codigo_candidatura:
            self.codigo_candidatura = self.gerar_codigo()
    
    def gerar_codigo(self):
        """Gera um código único de 8 caracteres"""
        return str(uuid.uuid4())[:8].upper()
    
    def to_dict(self):
        """Converte o objeto para dicionário"""
        return {
            'id': self.id,
            'nome_candidato': self.nome_candidato,
            'email': self.email,
            'telefone': self.telefone,
            'curso_id': self.curso_id,
            'documento_cpf': self.documento_cpf,
            'codigo_candidatura': self.codigo_candidatura,
            'status': self.status,
            'data_candidatura': self.data_candidatura.isoformat() if self.data_candidatura else None,
            'observacoes': self.observacoes,
            'curso_nome': self.curso.nome if self.curso else None
        }

