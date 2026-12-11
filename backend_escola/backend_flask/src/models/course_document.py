from datetime import datetime
from src.database import db


class CourseDocument(db.Model):
    __tablename__ = 'curso_documentos'

    id = db.Column(db.Integer, primary_key=True)
    curso_id = db.Column(db.Integer, db.ForeignKey('cursos.id', ondelete='CASCADE'), nullable=False)
    titulo = db.Column(db.String(200), nullable=True)
    filename = db.Column(db.String(255), nullable=False)
    original_name = db.Column(db.String(255), nullable=False)
    mime_type = db.Column(db.String(120), nullable=True)
    tamanho = db.Column(db.Integer, nullable=True)
    url = db.Column(db.String(255), nullable=False)
    criado_em = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'curso_id': self.curso_id,
            'titulo': self.titulo,
            'filename': self.filename,
            'original_name': self.original_name,
            'mime_type': self.mime_type,
            'tamanho': self.tamanho,
            'url': self.url,
            'criado_em': self.criado_em.isoformat() if self.criado_em else None,
        }

