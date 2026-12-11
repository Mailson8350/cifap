from src.database import db
from datetime import datetime

class Contato(db.Model):
    __tablename__ = 'contatos'
    
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), nullable=False)
    telefone = db.Column(db.String(30), nullable=True)
    assunto = db.Column(db.String(200))
    mensagem = db.Column(db.Text, nullable=False)
    data_envio = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.Enum('novo', 'lido', 'respondido', 'arquivado', name='status_contato'), default='novo')
    
    # Relacionamento com respostas de email
    email_responses = db.relationship('EmailResponse', back_populates='contact', cascade='all, delete-orphan')
    
    def to_dict(self):
        """Converte o objeto para dicionário"""
        return {
            'id': self.id,
            'nome': self.nome,
            'email': self.email,
            'assunto': self.assunto,
            'telefone': self.telefone,
            'mensagem': self.mensagem,
            'data_envio': self.data_envio.isoformat() if self.data_envio else None,
            'status': self.status
        }

