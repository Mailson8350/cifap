from flask import Blueprint, request, jsonify
from src.models.institution import Institution


tenant_bp = Blueprint('tenant', __name__)


@tenant_bp.route('/api/tenants/resolve', methods=['GET'])
def resolve_tenant():
    host = request.args.get('host') or request.headers.get('Host')
    if not host:
        return jsonify({'error': 'host required'}), 400

    # normalizar subdomínio (remover porta)
    host = host.split(':')[0]

    inst = Institution.query.filter_by(domain=host).first()
    if not inst:
        # tentar subdomínio: foo.example.com -> usar host inteiro
        # ou aceitar apenas o host completo: já coberto acima
        return jsonify({'found': False}), 404

    return jsonify({'found': True, 'institution': inst.to_dict()}), 200


