from src.database import db


class EmailSettings(db.Model):
    __tablename__ = 'email_settings'

    id = db.Column(db.Integer, primary_key=True)
    smtp_server = db.Column(db.String(255), nullable=False, default='smtp.gmail.com')
    smtp_port = db.Column(db.Integer, nullable=False, default=587)
    sender_email = db.Column(db.String(255), nullable=True)
    sender_password = db.Column(db.String(255), nullable=True)
    sender_name = db.Column(db.String(255), nullable=True, default='Instituição')

    def to_dict(self):
        return {
            'smtp_server': self.smtp_server,
            'smtp_port': self.smtp_port,
            'sender_email': self.sender_email,
            'sender_name': self.sender_name,
            # Nunca retornar a senha em GET
        }


