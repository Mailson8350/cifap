from flask import Blueprint, request, jsonify, current_app
import os
from werkzeug.utils import secure_filename
from src.database import db
from src.models.theme import Theme
from src.routes.auth_guard import is_superadmin_request

theme_bp = Blueprint('theme', __name__)


@theme_bp.route('/api/theme', methods=['GET'])
def get_theme():
    try:
        theme = Theme.query.first()
        if not theme:
            theme = Theme()
            db.session.add(theme)
            db.session.commit()
        return jsonify(theme.to_public_dict()), 200
    except Exception as e:
        return jsonify({'error': 'Erro ao obter tema', 'message': str(e)}), 500


@theme_bp.route('/api/theme', methods=['PUT'])
def update_theme():
    try:
        ok, reason = is_superadmin_request()
        if not ok:
            return jsonify({'error': 'Forbidden'}), 403
        data = request.get_json() or {}
        theme = Theme.query.first()
        if not theme:
            theme = Theme()
            db.session.add(theme)

        theme_data = data.get('theme', {})
        if 'primaryColor' in theme_data:
            theme.primary_color = theme_data['primaryColor']
        if 'secondaryColor' in theme_data:
            theme.secondary_color = theme_data['secondaryColor']
        if 'logo' in theme_data:
            theme.logo_url = theme_data['logo']
        if 'accentColor' in theme_data:
            theme.accent_color = theme_data['accentColor']
        if 'surfaceColor' in theme_data:
            theme.surface_color = theme_data['surfaceColor']
        if 'textPrimary' in theme_data:
            theme.text_primary_color = theme_data['textPrimary']
        if 'textSecondary' in theme_data:
            theme.text_secondary_color = theme_data['textSecondary']

        db.session.commit()
        return jsonify({'message': 'Tema atualizado com sucesso', 'data': theme.to_public_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro ao atualizar tema', 'message': str(e)}), 500


@theme_bp.route('/api/theme/public', methods=['GET'])
def get_theme_public():
    try:
        theme = Theme.query.first()
        if not theme:
            theme = Theme()
            db.session.add(theme)
            db.session.commit()
        return jsonify(theme.to_public_dict()), 200
    except Exception as e:
        return jsonify({'error': 'Erro ao obter tema público', 'message': str(e)}), 500


@theme_bp.route('/api/theme/logo', methods=['POST'])
def upload_logo():
    try:
        ok, reason = is_superadmin_request()
        if not ok:
            return jsonify({'error': 'Forbidden'}), 403
        if 'file' not in request.files:
            return jsonify({'error': 'Nenhum arquivo enviado'}), 400
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'Nome de arquivo inválido'}), 400

        filename = secure_filename(file.filename)
        upload_folder = current_app.config.get('UPLOAD_FOLDER')
        if not os.path.exists(upload_folder):
            os.makedirs(upload_folder)
        filepath = os.path.join(upload_folder, filename)
        file.save(filepath)

        # Atualizar tema com URL do logo
        theme = Theme.query.first()
        if not theme:
            theme = Theme()
            db.session.add(theme)
        theme.logo_url = f"/uploads/{filename}"
        db.session.commit()

        return jsonify({'message': 'Logo atualizado com sucesso', 'data': theme.to_public_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Erro ao fazer upload do logo', 'message': str(e)}), 500


