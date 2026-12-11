from flask import Blueprint, request, jsonify
from src.database import db
from src.models.system_settings import SystemSettings
from src.models.usuario import Usuario


settings_bp = Blueprint('settings', __name__)


def require_superadmin():
    # Simplified super check: finds a user with cargo 'superadmin'
    # In production, derive from auth token/session
    user = Usuario.query.filter_by(cargo='superadmin').first()
    return user is not None


@settings_bp.route('/api/settings', methods=['GET'])
def get_settings():
    settings = SystemSettings.query.first()
    if not settings:
        settings = SystemSettings()
        db.session.add(settings)
        db.session.commit()
    return jsonify(settings.to_dict()), 200


@settings_bp.route('/api/settings', methods=['PUT'])
def update_settings():
    if not require_superadmin():
        return jsonify({'error': 'Forbidden'}), 403

    data = request.get_json() or {}
    settings = SystemSettings.query.first()
    if not settings:
        settings = SystemSettings()
        db.session.add(settings)

    for field in [
        'enable_courses', 'enable_events', 'enable_news', 'enable_gallery',
        'enable_testimonials', 'enable_applications', 'enable_contacts']:
        if field in data:
            setattr(settings, field, bool(data[field]))

    db.session.commit()
    return jsonify(settings.to_dict()), 200


