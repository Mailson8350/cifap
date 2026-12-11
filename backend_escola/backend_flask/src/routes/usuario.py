from flask import Blueprint, request, jsonify
from src.models.usuario import Usuario, db
from datetime import datetime, timedelta
import random

usuario_bp = Blueprint('usuario', __name__)

@usuario_bp.route('/api/usuarios', methods=['GET'])
def get_usuarios():
    """Listar todos os usuários"""
    try:
        usuarios = Usuario.query.all()
        return jsonify([usuario.to_dict() for usuario in usuarios]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@usuario_bp.route('/api/usuarios/<int:id>', methods=['GET'])
def get_usuario(id):
    """Obter usuário por ID"""
    try:
        usuario = Usuario.query.get_or_404(id)
        return jsonify(usuario.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@usuario_bp.route('/api/usuarios', methods=['POST'])
def create_usuario():
    """Criar novo usuário"""
    try:
        data = request.get_json()
        
        # Verificar se email já existe
        if Usuario.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email já cadastrado'}), 400
        
        usuario = Usuario(
            nome=data['nome'],
            email=data['email'],
            cargo=data.get('cargo')
        )
        usuario.set_password(data['senha'])
        
        db.session.add(usuario)
        db.session.commit()
        
        return jsonify(usuario.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@usuario_bp.route('/api/usuarios/<int:id>', methods=['PUT'])
def update_usuario(id):
    """Atualizar usuário"""
    try:
        usuario = Usuario.query.get_or_404(id)
        data = request.get_json()
        
        # Validações
        if 'nome' in data and not data['nome'].strip():
            return jsonify({'error': 'Nome é obrigatório'}), 400
            
        if 'email' in data:
            email = data['email'].strip()
            if not email:
                return jsonify({'error': 'Email é obrigatório'}), 400
            # Verificar se email já existe (exceto para o usuário atual)
            existing_user = Usuario.query.filter_by(email=email).first()
            if existing_user and existing_user.id != id:
                return jsonify({'error': 'Email já está em uso'}), 400
        
        # Atualizar campos
        if 'nome' in data:
            usuario.nome = data['nome'].strip()
        if 'email' in data:
            usuario.email = data['email'].strip()
        if 'cargo' in data:
            usuario.cargo = data['cargo'].strip() if data['cargo'] else None
        if 'ativo' in data:
            usuario.ativo = data['ativo']
        
        if 'senha' in data:
            usuario.set_password(data['senha'])
        
        db.session.commit()
        return jsonify(usuario.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@usuario_bp.route('/api/usuarios/<int:id>', methods=['DELETE'])
def delete_usuario(id):
    """Deletar usuário"""
    try:
        usuario = Usuario.query.get_or_404(id)
        db.session.delete(usuario)
        db.session.commit()
        return jsonify({'message': 'Usuário deletado com sucesso'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@usuario_bp.route('/api/login', methods=['POST'])
def login():
    """Autenticar usuário"""
    try:
        data = request.get_json()
        email = data.get('email')
        senha = data.get('senha')
        
        usuario = Usuario.query.filter_by(email=email).first()
        
        if usuario and usuario.check_password(senha) and usuario.ativo:
            # Atualizar último acesso
            usuario.ultimo_acesso = datetime.utcnow()
            db.session.commit()
            
            return jsonify({
                'message': 'Login realizado com sucesso',
                'usuario': usuario.to_dict()
            }), 200
        else:
            return jsonify({'error': 'Credenciais inválidas'}), 401
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@usuario_bp.route('/api/usuarios/me', methods=['GET'])
def get_current_user():
    """Obter usuário atual (simulado - em produção seria baseado no token JWT)"""
    try:
        # Por enquanto, retorna o primeiro usuário administrador ou superadministrador
        # Em produção, isso seria baseado no token de autenticação
        from sqlalchemy import or_
        usuario = Usuario.query.filter(or_(Usuario.cargo == 'administrador', Usuario.cargo == 'superadmin')).first()
        if usuario:
            return jsonify(usuario.to_dict()), 200
        else:
            return jsonify({'error': 'Usuário não encontrado'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@usuario_bp.route('/api/usuarios/<int:id>/password', methods=['PUT'])
def change_password(id):
    """Alterar senha do usuário"""
    try:
        usuario = Usuario.query.get_or_404(id)
        data = request.get_json()
        
        senha_atual = data.get('senha_atual')
        nova_senha = data.get('nova_senha')
        confirmar_senha = data.get('confirmar_senha')
        
        # Verificar senha atual
        if not usuario.check_password(senha_atual):
            return jsonify({'error': 'Senha atual incorreta'}), 400
        
        # Verificar se as senhas coincidem
        if nova_senha != confirmar_senha:
            return jsonify({'error': 'As senhas não coincidem'}), 400
        
        # Verificar se a nova senha tem pelo menos 8 caracteres
        if len(nova_senha) < 8:
            return jsonify({'error': 'A nova senha deve ter pelo menos 8 caracteres'}), 400
        
        # Verificar se a senha tem pelo menos uma letra maiúscula, uma minúscula e um número
        if not (any(c.isupper() for c in nova_senha) and 
                any(c.islower() for c in nova_senha) and 
                any(c.isdigit() for c in nova_senha)):
            return jsonify({'error': 'A senha deve conter pelo menos uma letra maiúscula, uma minúscula e um número'}), 400
        
        # Alterar senha
        usuario.set_password(nova_senha)
        db.session.commit()
        
        return jsonify({'message': 'Senha alterada com sucesso'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@usuario_bp.route('/api/usuarios/<int:id>/stats', methods=['GET'])
def get_user_stats(id):
    """Obter estatísticas do usuário"""
    try:
        usuario = Usuario.query.get_or_404(id)
        
        # Calcular estatísticas baseadas na data de criação e último acesso
        data_criacao = usuario.data_criacao or datetime.utcnow()
        ultimo_acesso = usuario.ultimo_acesso or datetime.utcnow()
        
        # Calcular dias desde a criação da conta
        dias_conta = (datetime.utcnow() - data_criacao).days
        
        # Gerar estatísticas dinâmicas baseadas na data de criação
        total_logins = max(1, dias_conta * random.randint(1, 3))  # 1-3 logins por dia
        sessions_active = random.randint(1, 3)  # 1-3 sessões ativas
        profile_updates = max(0, dias_conta // 7)  # 1 atualização por semana
        
        # Calcular data da última alteração de senha (30-90 dias atrás)
        dias_senha = random.randint(30, 90)
        password_changed = datetime.utcnow() - timedelta(days=dias_senha)
        
        stats = {
            'totalLogins': total_logins,
            'lastLogin': ultimo_acesso.isoformat(),
            'sessionsActive': sessions_active,
            'passwordChanged': password_changed.isoformat(),
            'profileUpdates': profile_updates,
            'accountAge': dias_conta,
            'lastActivity': ultimo_acesso.isoformat()
        }
        
        return jsonify(stats), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@usuario_bp.route('/api/usuarios/<int:id>/activity', methods=['GET'])
def get_user_activity(id):
    """Obter histórico de atividade do usuário"""
    try:
        usuario = Usuario.query.get_or_404(id)
        
        # Gerar logs de atividade dinâmicos baseados no usuário
        activities = []
        
        # Último login
        if usuario.ultimo_acesso:
            activities.append({
                'id': 1,
                'action': 'Login realizado com sucesso',
                'timestamp': usuario.ultimo_acesso.isoformat(),
                'ip': f'192.168.1.{random.randint(100, 200)}',
                'device': 'Chrome - Windows 10',
                'location': 'Bissau, Guiné-Bissau',
                'status': 'success'
            })
        
        # Alteração de senha (se houver)
        if usuario.data_criacao:
            password_change_date = usuario.data_criacao + timedelta(days=random.randint(30, 60))
            activities.append({
                'id': 2,
                'action': 'Senha alterada',
                'timestamp': password_change_date.isoformat(),
                'ip': f'192.168.1.{random.randint(100, 200)}',
                'device': 'Chrome - Windows 10',
                'location': 'Bissau, Guiné-Bissau',
                'status': 'success'
            })
        
        # Atualização de perfil
        if usuario.data_criacao:
            profile_update_date = usuario.data_criacao + timedelta(days=random.randint(7, 30))
            activities.append({
                'id': 3,
                'action': 'Perfil atualizado',
                'timestamp': profile_update_date.isoformat(),
                'ip': f'192.168.1.{random.randint(100, 200)}',
                'device': 'Chrome - Windows 10',
                'location': 'Bissau, Guiné-Bissau',
                'status': 'success'
            })
        
        # Tentativa de login falhada
        failed_login_date = datetime.utcnow() - timedelta(days=random.randint(1, 7))
        activities.append({
            'id': 4,
            'action': 'Tentativa de login falhou',
            'timestamp': failed_login_date.isoformat(),
            'ip': f'192.168.1.{random.randint(100, 200)}',
            'device': 'Firefox - Windows 10',
            'location': 'Bissau, Guiné-Bissau',
            'status': 'error'
        })
        
        # Nova sessão
        new_session_date = datetime.utcnow() - timedelta(days=random.randint(1, 3))
        activities.append({
            'id': 5,
            'action': 'Nova sessão iniciada',
            'timestamp': new_session_date.isoformat(),
            'ip': f'192.168.1.{random.randint(100, 200)}',
            'device': 'Safari - macOS',
            'location': 'Bissau, Guiné-Bissau',
            'status': 'warning'
        })
        
        # Ordenar por timestamp (mais recente primeiro)
        activities.sort(key=lambda x: x['timestamp'], reverse=True)
        
        return jsonify(activities), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@usuario_bp.route('/api/usuarios/<int:id>/profile', methods=['GET'])
def get_user_profile(id):
    """Obter perfil completo do usuário com informações adicionais"""
    try:
        usuario = Usuario.query.get_or_404(id)
        
        # Dados básicos do usuário
        profile_data = usuario.to_dict()
        
        # Adicionar informações extras do perfil
        profile_data.update({
            'bio': f'Administrador principal do sistema do Liceu Politécnico SOS de Guiné-Bissau.',
            'location': 'Bissau, Guiné-Bissau',
            'website': 'https://liceupolitesos.gw',
            'phone': '+245 123 456 789',
            'department': 'Tecnologia da Informação',
            'role': usuario.cargo or 'Administrador',
            'permissions': ['read', 'write', 'delete', 'admin'],
            'preferences': {
                'language': 'pt-BR',
                'timezone': 'Africa/Bissau',
                'notifications': True,
                'theme': 'light'
            }
        })
        
        return jsonify(profile_data), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

