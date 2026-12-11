from datetime import datetime
from src.database import db

class Evento(db.Model):
    __tablename__ = 'eventos'
    
    id = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(200), nullable=False)
    descricao = db.Column(db.Text, nullable=False)
    data_inicio = db.Column(db.DateTime, nullable=False)
    data_fim = db.Column(db.DateTime)
    local = db.Column(db.String(200))
    imagem_url = db.Column(db.String(255))
    data_criacao = db.Column(db.DateTime, default=datetime.utcnow)
    organizador_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'))
    status = db.Column(db.Enum('agendado', 'em_andamento', 'concluido', 'cancelado', name='status_evento'), default='agendado')
    
    def to_dict(self):
        """Converte o objeto para dicionário"""
        return {
            'id': self.id,
            'titulo': self.titulo,
            'descricao': self.descricao,
            'data_inicio': self.data_inicio.isoformat() if self.data_inicio else None,
            'data_fim': self.data_fim.isoformat() if self.data_fim else None,
            'local': self.local,
            'imagem_url': self.imagem_url,
            'data_criacao': self.data_criacao.isoformat() if self.data_criacao else None,
            'organizador_id': self.organizador_id,
            'status': self.status,
            'organizador_nome': None  # Será preenchido posteriormente se necessário
        }

