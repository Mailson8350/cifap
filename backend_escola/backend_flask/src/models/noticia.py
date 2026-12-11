from datetime import datetime
from src.database import db

class Noticia(db.Model):
    __tablename__ = 'noticias'
    
    id = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(200), nullable=False)
    conteudo = db.Column(db.Text, nullable=False)
    imagem_url = db.Column(db.String(255))
    data_publicacao = db.Column(db.DateTime, default=datetime.utcnow)
    data_atualizacao = db.Column(db.DateTime)
    autor_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'))
    status = db.Column(db.Enum('rascunho', 'publicado', 'arquivado', name='status_noticia'), default='rascunho')
    
    def to_dict(self):
        """Converte o objeto para dicionário"""
        return {
            'id': self.id,
            'titulo': self.titulo,
            'conteudo': self.conteudo,
            'imagem_url': self.imagem_url,
            'data_publicacao': self.data_publicacao.isoformat() if self.data_publicacao else None,
            'data_atualizacao': self.data_atualizacao.isoformat() if self.data_atualizacao else None,
            'autor_id': self.autor_id,
            'status': self.status,
            'autor_nome': None  # Será preenchido posteriormente se necessário
        }

