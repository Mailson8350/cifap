from datetime import datetime
from src.database import db


class InstitutionSettings(db.Model):
    __tablename__ = 'institution_settings'

    id = db.Column(db.Integer, primary_key=True)
    institution_id = db.Column(db.Integer, db.ForeignKey('institutions.id'), unique=True, nullable=False)

    # Feature flags específicas da instituição
    enable_courses = db.Column(db.Boolean, default=True, nullable=False)
    enable_events = db.Column(db.Boolean, default=True, nullable=False)
    enable_news = db.Column(db.Boolean, default=True, nullable=False)
    enable_gallery = db.Column(db.Boolean, default=True, nullable=False)
    enable_testimonials = db.Column(db.Boolean, default=True, nullable=False)
    enable_applications = db.Column(db.Boolean, default=True, nullable=False)
    enable_contacts = db.Column(db.Boolean, default=True, nullable=False)

    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'institution_id': self.institution_id,
            'enable_courses': self.enable_courses,
            'enable_events': self.enable_events,
            'enable_news': self.enable_news,
            'enable_gallery': self.enable_gallery,
            'enable_testimonials': self.enable_testimonials,
            'enable_applications': self.enable_applications,
            'enable_contacts': self.enable_contacts,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


