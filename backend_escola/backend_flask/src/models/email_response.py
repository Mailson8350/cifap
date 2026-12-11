from src.database import db
from datetime import datetime

class EmailResponse(db.Model):
    __tablename__ = 'email_responses'
    
    id = db.Column(db.Integer, primary_key=True, index=True)
    contact_id = db.Column(db.Integer, db.ForeignKey('contatos.id'), nullable=False)
    subject = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)
    sent_at = db.Column(db.DateTime, default=datetime.utcnow)
    sent_successfully = db.Column(db.Boolean, default=False)
    error_message = db.Column(db.Text, nullable=True)
    
    # Relacionamento com a mensagem de contacto
    contact = db.relationship("Contato", back_populates="email_responses")
    
    def to_dict(self):
        return {
            'id': self.id,
            'contact_id': self.contact_id,
            'subject': self.subject,
            'message': self.message,
            'sent_at': self.sent_at.isoformat() if self.sent_at else None,
            'sent_successfully': self.sent_successfully,
            'error_message': self.error_message
        } 