#!/usr/bin/env python3
"""
Script simples para testar o sistema de email
"""

import os
import sys
from dotenv import load_dotenv

# Carregar variáveis de ambiente
load_dotenv()

def check_email_config():
    """Verifica a configuração de email"""
    
    print("🔍 Verificando configuração de email...")
    print("=" * 50)
    
    # Verificar variáveis de ambiente
    smtp_server = os.getenv('SMTP_SERVER')
    smtp_port = os.getenv('SMTP_PORT')
    sender_email = os.getenv('SENDER_EMAIL')
    sender_password = os.getenv('SENDER_PASSWORD')
    sender_name = os.getenv('SENDER_NAME')
    
    print(f"📧 Servidor SMTP: {smtp_server}")
    print(f"🔌 Porta SMTP: {smtp_port}")
    print(f"📨 Email remetente: {sender_email}")
    print(f"🔐 Senha: {'*' * len(sender_password) if sender_password else 'Não configurada'}")
    print(f"👤 Nome remetente: {sender_name}")
    
    # Verificar se as credenciais estão configuradas
    if not sender_email or not sender_password:
        print("\n❌ Credenciais de email não configuradas!")
        print("\n📋 Para configurar o email:")
        print("1. Edite o arquivo .env no diretório backend_flask")
        print("2. Configure as seguintes variáveis:")
        print("   SENDER_EMAIL=seu-email@gmail.com")
        print("   SENDER_PASSWORD=sua-senha-de-app")
        print("\n🔐 Para Gmail:")
        print("1. Ative a verificação em duas etapas: https://myaccount.google.com/security")
        print("2. Crie uma senha de app: https://myaccount.google.com/apppasswords")
        print("3. Use a senha gerada (não sua senha normal)")
        return False
    
    print("\n✅ Configuração básica verificada!")
    return True

def test_email_connection():
    """Testa a conexão com o servidor SMTP"""
    
    print("\n🔍 Testando conexão SMTP...")
    
    try:
        import smtplib
        import ssl
        
        smtp_server = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
        smtp_port = int(os.getenv('SMTP_PORT', '587'))
        sender_email = os.getenv('SENDER_EMAIL')
        sender_password = os.getenv('SENDER_PASSWORD')
        
        context = ssl.create_default_context()
        
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls(context=context)
            server.login(sender_email, sender_password)
        
        print("✅ Conexão SMTP testada com sucesso!")
        return True
        
    except smtplib.SMTPAuthenticationError:
        print("❌ Erro de autenticação SMTP!")
        print("\n🔧 Soluções:")
        print("1. Verifique se o email e senha estão corretos")
        print("2. Para Gmail, use uma senha de app (não sua senha normal)")
        print("3. Ative a verificação em duas etapas no Google")
        return False
        
    except Exception as e:
        print(f"❌ Erro de conexão: {str(e)}")
        return False

def show_instructions():
    """Mostra instruções para configurar o email"""
    
    print("\n📋 INSTRUÇÕES PARA CONFIGURAR EMAIL")
    print("=" * 50)
    
    print("\n🔧 Opção 1: Configurar Gmail")
    print("1. Vá para https://myaccount.google.com/security")
    print("2. Ative a 'Verificação em duas etapas'")
    print("3. Vá para https://myaccount.google.com/apppasswords")
    print("4. Selecione 'Email' e gere uma senha")
    print("5. Edite o arquivo .env e configure:")
    print("   SENDER_EMAIL=seu-email@gmail.com")
    print("   SENDER_PASSWORD=sua-senha-de-app")
    
    print("\n🔧 Opção 2: Configurar Outlook/Hotmail")
    print("1. Edite o arquivo .env e configure:")
    print("   SMTP_SERVER=smtp-mail.outlook.com")
    print("   SMTP_PORT=587")
    print("   SENDER_EMAIL=seu-email@outlook.com")
    print("   SENDER_PASSWORD=sua-senha")
    
    print("\n🔧 Opção 3: Configurar Yahoo")
    print("1. Edite o arquivo .env e configure:")
    print("   SMTP_SERVER=smtp.mail.yahoo.com")
    print("   SMTP_PORT=587")
    print("   SENDER_EMAIL=seu-email@yahoo.com")
    print("   SENDER_PASSWORD=sua-senha")
    
    print("\n📁 Arquivo .env atual:")
    print("Localização: backend_flask/.env")
    
    print("\n🔄 Após configurar:")
    print("1. Reinicie o servidor Flask")
    print("2. Teste o envio de email através da interface administrativa")

def main():
    """Função principal"""
    
    print("🚀 Teste do Sistema de Email - Universidade Moderna")
    print("=" * 60)
    
    # Verificar configuração
    if not check_email_config():
        show_instructions()
        return
    
    # Testar conexão
    if test_email_connection():
        print("\n🎉 Sistema de email configurado com sucesso!")
        print("✅ Você pode agora enviar emails através da interface administrativa")
    else:
        print("\n❌ Falha na configuração do email")
        show_instructions()

if __name__ == "__main__":
    main()
