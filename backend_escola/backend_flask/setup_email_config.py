#!/usr/bin/env python3
"""
Script para configurar o sistema de email de forma segura
"""

import os
import getpass
import smtplib
import ssl
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

def test_smtp_connection(email, password, smtp_server='smtp.gmail.com', smtp_port=587):
    """Testa a conexão SMTP com as credenciais fornecidas"""
    try:
        context = ssl.create_default_context()
        
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls(context=context)
            server.login(email, password)
        
        print("✅ Conexão SMTP testada com sucesso!")
        return True
        
    except smtplib.SMTPAuthenticationError:
        print("❌ Erro de autenticação. Verifique o email e senha.")
        return False
    except Exception as e:
        print(f"❌ Erro de conexão: {str(e)}")
        return False

def create_env_file():
    """Cria arquivo .env com configurações de email"""
    
    print("🔧 Configuração do Sistema de Email")
    print("=" * 50)
    
    # Solicitar informações do usuário
    print("\n📧 Configurações de Email:")
    email = input("Email (ex: seu-email@gmail.com): ").strip()
    
    if not email:
        print("❌ Email é obrigatório!")
        return False
    
    print("\n🔐 Para Gmail, você precisa usar uma 'Senha de App':")
    print("1. Ative a verificação em duas etapas: https://myaccount.google.com/security")
    print("2. Crie uma senha de app: https://myaccount.google.com/apppasswords")
    print("3. Use a senha gerada (não sua senha normal)")
    
    password = getpass.getpass("Senha de App: ").strip()
    
    if not password:
        print("❌ Senha é obrigatória!")
        return False
    
    # Testar conexão
    print("\n🔍 Testando conexão SMTP...")
    if not test_smtp_connection(email, password):
        return False
    
    # Configurações adicionais
    smtp_server = input("Servidor SMTP (Enter para Gmail): ").strip() or "smtp.gmail.com"
    smtp_port = input("Porta SMTP (Enter para 587): ").strip() or "587"
    sender_name = input("Nome do remetente (Enter para 'Universidade Moderna'): ").strip() or "Universidade Moderna"
    
    # Criar conteúdo do arquivo .env
    env_content = f"""# Configurações de Email SMTP
SMTP_SERVER={smtp_server}
SMTP_PORT={smtp_port}
SENDER_EMAIL={email}
SENDER_PASSWORD={password}
SENDER_NAME={sender_name}

# Configurações do Flask
FLASK_ENV=development
FLASK_DEBUG=True
"""
    
    # Salvar arquivo .env
    try:
        with open('.env', 'w', encoding='utf-8') as f:
            f.write(env_content)
        
        print("\n✅ Arquivo .env criado com sucesso!")
        print("📁 Localização: backend_flask/.env")
        
        # Mostrar instruções
        print("\n📋 Próximos passos:")
        print("1. Reinicie o servidor Flask para carregar as novas configurações")
        print("2. Teste o envio de email através da interface administrativa")
        print("3. O arquivo .env contém informações sensíveis - não o compartilhe!")
        
        return True
        
    except Exception as e:
        print(f"❌ Erro ao criar arquivo .env: {str(e)}")
        return False

def main():
    """Função principal"""
    print("🚀 Configurador do Sistema de Email - Universidade Moderna")
    print("=" * 60)
    
    # Verificar se já existe arquivo .env
    if os.path.exists('.env'):
        print("⚠️  Arquivo .env já existe!")
        overwrite = input("Deseja sobrescrever? (s/N): ").strip().lower()
        if overwrite != 's':
            print("❌ Configuração cancelada.")
            return
    
    # Criar configuração
    if create_env_file():
        print("\n🎉 Configuração concluída com sucesso!")
    else:
        print("\n❌ Configuração falhou. Tente novamente.")

if __name__ == "__main__":
    main()
