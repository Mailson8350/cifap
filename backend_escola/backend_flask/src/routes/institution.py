from flask import Blueprint, request, jsonify
from src.database import db
from src.models.institution import Institution
from src.models.usuario import Usuario
from src.models.institution_settings import InstitutionSettings
from src.routes.auth_guard import is_superadmin_request


institution_bp = Blueprint('institution', __name__)


def require_superadmin():
    return Usuario.query.filter_by(cargo='superadmin').first() is not None


@institution_bp.route('/api/institutions', methods=['GET'])
def list_institutions():
    items = Institution.query.all()
    return jsonify([i.to_dict() for i in items]), 200


@institution_bp.route('/api/institutions', methods=['POST'])
def create_institution():
    ok, reason = is_superadmin_request()
    if not ok:
        return jsonify({'error': 'Forbidden'}), 403
    data = request.get_json() or {}
    name = data.get('name')
    if not name:
        return jsonify({'error': 'name is required'}), 400
    inst = Institution(
        name=name,
        acronym=data.get('acronym'),
        contact_email=data.get('contact_email'),
        domain=data.get('domain'),
        active=bool(data.get('active', True))
    )
    db.session.add(inst)
    db.session.commit()
    return jsonify(inst.to_dict()), 201


@institution_bp.route('/api/institutions/<int:inst_id>', methods=['PUT'])
def update_institution(inst_id: int):
    ok, reason = is_superadmin_request()
    if not ok:
        return jsonify({'error': 'Forbidden'}), 403
    inst = Institution.query.get_or_404(inst_id)
    data = request.get_json() or {}
    for field in ['name', 'acronym', 'contact_email', 'domain', 'active']:
        if field in data:
            setattr(inst, field, data[field])
    db.session.commit()
    return jsonify(inst.to_dict()), 200


@institution_bp.route('/api/institutions/<int:inst_id>', methods=['DELETE'])
def delete_institution(inst_id: int):
    ok, reason = is_superadmin_request()
    if not ok:
        return jsonify({'error': 'Forbidden'}), 403
    inst = Institution.query.get_or_404(inst_id)
    db.session.delete(inst)
    db.session.commit()
    return jsonify({'message': 'Deleted'}), 200


@institution_bp.route('/api/institutions/<int:inst_id>/admins', methods=['POST'])
def create_institution_admin(inst_id: int):
    ok, reason = is_superadmin_request()
    if not ok:
        return jsonify({'error': 'Forbidden'}), 403
    inst = Institution.query.get_or_404(inst_id)
    data = request.get_json() or {}
    nome = data.get('nome')
    email = data.get('email')
    senha = data.get('senha') or 'admin123'
    if not (nome and email):
        return jsonify({'error': 'nome and email are required'}), 400
    if Usuario.query.filter_by(email=email).first():
        return jsonify({'error': 'email already exists'}), 409
    user = Usuario(nome=nome, email=email, cargo='administrador', institution_id=inst.id)
    user.set_password(senha)
    db.session.add(user)
    db.session.commit()
    return jsonify(user.to_dict()), 201


@institution_bp.route('/api/institutions/<int:inst_id>/settings', methods=['GET'])
def get_institution_settings(inst_id: int):
    ok, reason = is_superadmin_request()
    if not ok:
        return jsonify({'error': 'Forbidden'}), 403
    Institution.query.get_or_404(inst_id)
    settings = InstitutionSettings.query.filter_by(institution_id=inst_id).first()
    if not settings:
        settings = InstitutionSettings(institution_id=inst_id)
        db.session.add(settings)
        db.session.commit()
    return jsonify(settings.to_dict()), 200


@institution_bp.route('/api/institutions/<int:inst_id>/settings', methods=['PUT'])
def update_institution_settings(inst_id: int):
    ok, reason = is_superadmin_request()
    if not ok:
        return jsonify({'error': 'Forbidden'}), 403
    Institution.query.get_or_404(inst_id)
    settings = InstitutionSettings.query.filter_by(institution_id=inst_id).first()
    if not settings:
        settings = InstitutionSettings(institution_id=inst_id)
        db.session.add(settings)
    data = request.get_json() or {}
    for field in [
        'enable_courses', 'enable_events', 'enable_news', 'enable_gallery',
        'enable_testimonials', 'enable_applications', 'enable_contacts']:
        if field in data:
            setattr(settings, field, bool(data[field]))
    db.session.commit()
    return jsonify(settings.to_dict()), 200


