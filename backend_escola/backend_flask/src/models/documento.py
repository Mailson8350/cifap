from datetime import datetime
from src.database import db

class Documento(db.Model):
    __tablename__ = 'documentos'
    
    id = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(200), nullable=False)
    tipo = db.Column(db.String(50), nullable=False)
    url = db.Column(db.String(255), nullable=False)
    candidatura_id = db.Column(db.Integer, db.ForeignKey('candidaturas.id'))
    data_upload = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Converte o objeto para dicionário"""
        return {
            'id': self.id,
            'titulo': self.titulo,
            'tipo': self.tipo,
            'url': self.url,
            'candidatura_id': self.candidatura_id,
            'data_upload': self.data_upload.isoformat() if self.data_upload else None
        }

