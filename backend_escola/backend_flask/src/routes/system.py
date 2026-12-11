from flask import Blueprint, request, jsonify
from datetime import datetime, timedelta
import os
import random
from src.database import db
from src.models.usuario import Usuario
from src.routes.auth_guard import is_superadmin_request
from src.services.email_service import EmailService


system_bp = Blueprint('system', __name__)

_shutdown_state = {
    'otp': None,
    'expires_at': None,
    'email': None,
}


def _generate_otp() -> str:
    return f"{random.randint(0, 999999):06d}"


@system_bp.route('/api/system/shutdown/request', methods=['POST'])
def request_shutdown():
    ok, reason = is_superadmin_request()
    if not ok:
        return jsonify({'error': 'Forbidden'}), 403

    data = request.get_json() or {}
    password = data.get('password')
    email = request.headers.get('X-User-Email')
    if not email or not password:
        return jsonify({'error': 'missing credentials'}), 400

    user = Usuario.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'invalid password'}), 401

    otp = _generate_otp()
    _shutdown_state['otp'] = otp
    _shutdown_state['expires_at'] = datetime.utcnow() + timedelta(minutes=5)
    _shutdown_state['email'] = email

    email_service = EmailService()
    subject = 'Código de Confirmação - Paragem Suprema'
    message = f"Seu código OTP é <b>{otp}</b>. Ele expira em 5 minutos."
    email_service.send_email(to_email=email, subject=subject, message=message)

    return jsonify({'message': 'OTP enviado para o e-mail do super admin'}), 200


@system_bp.route('/api/system/shutdown/confirm', methods=['POST'])
def confirm_shutdown():
    ok, reason = is_superadmin_request()
    if not ok:
        return jsonify({'error': 'Forbidden'}), 403

    data = request.get_json() or {}
    otp = data.get('otp')
    if not otp:
        return jsonify({'error': 'missing otp'}), 400

    if not _shutdown_state['otp'] or not _shutdown_state['expires_at']:
        return jsonify({'error': 'no pending request'}), 400
    if datetime.utcnow() > _shutdown_state['expires_at']:
        _shutdown_state['otp'] = None
        _shutdown_state['expires_at'] = None
        return jsonify({'error': 'otp expired'}), 400
    if otp != _shutdown_state['otp']:
        return jsonify({'error': 'invalid otp'}), 400

    # Clear state first
    _shutdown_state['otp'] = None
    _shutdown_state['expires_at'] = None
    _shutdown_state['email'] = None

    # Respond success before shutdown
    # Clients should treat connection drop as expected
    try:
        # Best-effort JSON response; server will terminate right after
        resp = jsonify({'message': 'Shutting down server'})
    except Exception:
        resp = ('', 200)

    # Schedule exit
    # Using os._exit to ensure immediate stop in dev context
    # In production, prefer a supervisor to handle graceful stop
    os._exit(0)
    return resp


