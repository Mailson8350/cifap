from datetime import datetime
from src.database import db
from sqlalchemy.orm import relationship

class Aluno(db.Model):
    """Modelo para representar um aluno"""
    __tablename__ = 'alunos'
    
    id = db.Column(db.Integer, primary_key=True)
    codigo = db.Column(db.String(50), unique=True, nullable=False, index=True)
    nome = db.Column(db.String(200), nullable=False)
    data_nascimento = db.Column(db.Date)
    turma = db.Column(db.String(50))
    ano_letivo_atual = db.Column(db.String(11))  # Formato "2025/2026"
    ativo = db.Column(db.Boolean, default=True)
    data_criacao = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relacionamento com encarregado
    encarregado_id = db.Column(db.Integer, db.ForeignKey('encarregados.id'), nullable=True)
    encarregado = relationship('Encarregado', backref='alunos')
    
    def to_dict(self):
        """Converte o objeto para dicionário"""
        return {
            'id': self.id,
            'codigo': self.codigo,
            'nome': self.nome,
            'data_nascimento': self.data_nascimento.isoformat() if self.data_nascimento else None,
            'turma': self.turma,
            'ano_letivo_atual': self.ano_letivo_atual,
            'ativo': self.ativo,
            'encarregado_id': self.encarregado_id
        }

