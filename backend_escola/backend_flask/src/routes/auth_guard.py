from flask import request
from typing import Optional, Tuple
from src.models.usuario import Usuario


def is_superadmin_request() -> Tuple[bool, Optional[str]]:
    try:
        email = request.headers.get('X-User-Email')
        if not email:
            # Sem header, fallback fraco
            user = Usuario.query.filter_by(cargo='superadmin', ativo=True).first()
            if user:
                return True, None
            return False, 'missing X-User-Email'
        user = Usuario.query.filter_by(email=email).first()
        if not user:
            return False, 'user not found'
        if not user.ativo:
            return False, 'user inactive'
        if (user.cargo or '').lower() != 'superadmin':
            return False, 'forbidden'
        return True, None
    except Exception as e:
        return False, str(e)


