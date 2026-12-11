from datetime import datetime
from src.database import db
from sqlalchemy.orm import relationship

class Boletim(db.Model):
    """Modelo para representar um boletim de notas"""
    __tablename__ = 'boletins'
    
    id = db.Column(db.Integer, primary_key=True)
    codigo_aluno = db.Column(db.String(50), nullable=False, index=True)
    trimestre = db.Column(db.Integer, nullable=False)  # 1, 2, ou 3
    ano_letivo = db.Column(db.String(11), nullable=False, index=True)  # Formato "2025/2026"
    caminho_pdf = db.Column(db.String(500), nullable=False)  # Caminho do arquivo PDF
    data_geracao = db.Column(db.DateTime, default=datetime.utcnow)
    data_atualizacao = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relacionamento com aluno
    aluno_id = db.Column(db.Integer, db.ForeignKey('alunos.id'), nullable=True)
    aluno = relationship('Aluno', backref='boletins')
    
    # Dados extraídos automaticamente do PDF
    codigo_extraido = db.Column(db.String(50), nullable=True, index=True)  # Código encontrado no PDF
    trimestre_extraido = db.Column(db.String(20), nullable=True, index=True)  # Trimestre encontrado no PDF (formato "1º Trimestre")
    ano_letivo_extraido = db.Column(db.String(11), nullable=True, index=True)  # Ano encontrado no PDF (formato "2025/2026")
    
    # Dados adicionais extraídos (opcional, para validação)
    nome_extraido = db.Column(db.String(200), nullable=True)  # Nome encontrado no PDF
    turma_extraida = db.Column(db.String(50), nullable=True)  # Turma encontrada no PDF
    
    # Metadados da extração
    dados_extraidos_automaticamente = db.Column(db.Boolean, default=False)
    confianca_extracao = db.Column(db.Float, nullable=True)  # 0.0 a 1.0
    data_extracao = db.Column(db.DateTime, nullable=True)
    erros_extracao = db.Column(db.Text, nullable=True)  # Log de erros
    metodo_extracao = db.Column(db.String(50), nullable=True)  # 'texto_nativo', 'ocr', 'manual'
    
    # Índices compostos para busca rápida
    __table_args__ = (
        db.Index('idx_boletim_lookup', 'codigo_aluno', 'trimestre', 'ano_letivo'),
        db.Index('idx_boletim_busca_extraido', 'codigo_extraido', 'trimestre_extraido', 'ano_letivo_extraido'),
    )
    
    def to_dict(self):
        """Converte o objeto para dicionário"""
        return {
            'id': self.id,
            'codigo_aluno': self.codigo_aluno,
            'trimestre': self.trimestre,
            'ano_letivo': self.ano_letivo,
            'caminho_pdf': self.caminho_pdf,
            'data_geracao': self.data_geracao.isoformat() if self.data_geracao else None,
            'data_atualizacao': self.data_atualizacao.isoformat() if self.data_atualizacao else None,
            'aluno_id': self.aluno_id,
            # Dados extraídos
            'codigo_extraido': self.codigo_extraido,
            'trimestre_extraido': self.trimestre_extraido,
            'ano_letivo_extraido': self.ano_letivo_extraido,
            'nome_extraido': self.nome_extraido,
            'turma_extraida': self.turma_extraida,
            'dados_extraidos_automaticamente': self.dados_extraidos_automaticamente,
            'confianca_extracao': self.confianca_extracao,
            'data_extracao': self.data_extracao.isoformat() if self.data_extracao else None,
            'metodo_extracao': self.metodo_extracao
        }

