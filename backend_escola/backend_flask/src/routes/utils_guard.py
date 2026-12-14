from typing import Optional, Tuple
from src.models.institution import Institution
from src.models.institution_settings import InstitutionSettings
from src.models.usuario import Usuario
from flask import request


def _infer_institution_id() -> Optional[int]:
    # Tentativa de inferência simples sem JWT: usa o primeiro superadmin ou admin
    user = Usuario.query.filter_by(cargo='superadmin').first() or Usuario.query.filter_by(cargo='administrador').first()
    if user and getattr(user, 'institution_id', None):
        return user.institution_id
    # fallback: primeira instituição existente
    inst = Institution.query.first()
    return inst.id if inst else None


def ensure_institution_active_and_feature(institution_id: Optional[int], feature_flag: str) -> Tuple[bool, Optional[str]]:
    if not institution_id:
        # Tentar ler do header
        try:
            header_value = request.headers.get('X-Institution-Id')
            if header_value:
                institution_id = int(header_value)
        except Exception:
            pass
    if not institution_id:
        institution_id = _infer_institution_id()
        if not institution_id:
            return False, 'institution_id ausente'
    inst = Institution.query.get(institution_id)
    if not inst:
        return False, 'Instituição não encontrada'
    if not inst.active:
        return False, 'Instituição desativada'
    settings = InstitutionSettings.query.filter_by(institution_id=institution_id).first()
    if settings is None:
        return True, None
    if hasattr(settings, feature_flag) and not getattr(settings, feature_flag):
        return False, f'Funcionalidade desabilitada: {feature_flag}'
    return True, None


