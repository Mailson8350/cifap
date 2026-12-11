from datetime import datetime
from src.database import db


class Theme(db.Model):
    __tablename__ = 'themes'

    id = db.Column(db.Integer, primary_key=True)
    primary_color = db.Column(db.String(20), nullable=False, default='#1e3a8a')
    secondary_color = db.Column(db.String(20), nullable=False, default='#7c3aed')
    logo_url = db.Column(db.String(512), nullable=True)
    accent_color = db.Column(db.String(20), nullable=True, default='#f59e0b')
    surface_color = db.Column(db.String(20), nullable=True, default='#ffffff')
    text_primary_color = db.Column(db.String(20), nullable=True, default='#111827')
    text_secondary_color = db.Column(db.String(20), nullable=True, default='#6b7280')
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_public_dict(self):
        return {
            'theme': {
                'primaryColor': self.primary_color,
                'secondaryColor': self.secondary_color,
                'accentColor': self.accent_color,
                'surfaceColor': self.surface_color,
                'textPrimary': self.text_primary_color,
                'textSecondary': self.text_secondary_color,
                'logo': self.logo_url
            },
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


