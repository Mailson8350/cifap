from src.database import db
from datetime import datetime

class Testemunho(db.Model):
    __tablename__ = 'testemunhos'
    
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(100), nullable=False)
    cargo = db.Column(db.String(100), nullable=False)
    conteudo = db.Column(db.Text, nullable=False)
    imagem_url = db.Column(db.String(500))
    avaliacao = db.Column(db.Integer, default=5)
    publicado = db.Column(db.Boolean, default=False)
    data_criacao = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'nome': self.nome,
            'cargo': self.cargo,
            'conteudo': self.conteudo,
            'imagem_url': self.imagem_url,
            'avaliacao': self.avaliacao,
            'publicado': self.publicado,
            'data_criacao': self.data_criacao.isoformat() if self.data_criacao else None
        } 