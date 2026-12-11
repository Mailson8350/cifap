from src.database import db
from datetime import datetime

class Galeria(db.Model):
    __tablename__ = 'galeria'
    
    id = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(100), nullable=False)
    descricao = db.Column(db.Text)
    imagem_url = db.Column(db.String(500), nullable=False)
    categoria = db.Column(db.String(50))
    publicado = db.Column(db.Boolean, default=False)
    data_criacao = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'titulo': self.titulo,
            'descricao': self.descricao,
            'imagem_url': self.imagem_url,
            'categoria': self.categoria,
            'publicado': self.publicado,
            'data_criacao': self.data_criacao.isoformat() if self.data_criacao else None
        } 