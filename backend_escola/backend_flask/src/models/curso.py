from datetime import datetime
from src.database import db

class Curso(db.Model):
    __tablename__ = 'cursos'
    
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(200), nullable=False)
    descricao = db.Column(db.Text, nullable=False)
    area = db.Column(db.String(100))
    duracao = db.Column(db.String(50))
    coordenador_id = db.Column(db.Integer, db.ForeignKey('usuarios.id'))
    status = db.Column(db.Enum('ativo', 'inativo', name='status_curso'), default='ativo')
    data_criacao = db.Column(db.DateTime, default=datetime.utcnow)
    documentos = db.relationship(
        'CourseDocument',
        backref='curso',
        cascade='all, delete-orphan',
        passive_deletes=True,
        lazy='selectin'
    )
    
    def to_dict(self):
        """Converte o objeto para dicionário"""
        return {
            'id': self.id,
            'nome': self.nome,
            'descricao': self.descricao,
            'area': self.area,
            'duracao': self.duracao,
            'coordenador_id': self.coordenador_id,
            'status': self.status,
            'data_criacao': self.data_criacao.isoformat() if self.data_criacao else None,
            'coordenador_nome': None,  # Será preenchido posteriormente se necessário
            'documentos': [
                doc.to_dict() for doc in sorted(
                    getattr(self, 'documentos', []),
                    key=lambda d: d.criado_em or datetime.utcnow(),
                    reverse=True
                )
            ]
        }

