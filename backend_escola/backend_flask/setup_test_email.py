#!/usr/bin/env python3
"""
Script para configurar sistema de email de teste usando Ethereal Email
"""

import os
import requests
import json

def create_test_email_config():
    """Cria configuração de email de teste usando Ethereal Email"""
    
    print("🔧 Configuração do Sistema de Email de Teste")
    print("=" * 50)
    
    print("\n📧 Este script irá configurar um email de teste usando Ethereal Email")
    print("Este é um serviço gratuito para testes que não envia emails reais.")
    
    # Criar conta de teste no Ethereal Email
    print("\n🔍 Criando conta de teste...")
    
    try:
        # Usar Ethereal Email para criar conta de teste
        response = requests.post('https://api.ethereal.email/create', json={
            'version': '0.0.3'
        })
        
        if response.status_code == 200:
            account = response.json()
            
            # Configurações para Ethereal Email
            smtp_server = "smtp.ethereal.email"
            smtp_port = "587"
            sender_email = account['user']
            sender_password = account['pass']
            sender_name = "Universidade Moderna (Teste)"
            
            # Criar conteúdo do arquivo .env
            env_content = f"""# Configurações de Email SMTP (TESTE)
# Este é um email de teste - não envia emails reais
SMTP_SERVER={smtp_server}
SMTP_PORT={smtp_port}
SENDER_EMAIL={sender_email}
SENDER_PASSWORD={sender_password}
SENDER_NAME={sender_name}

# Configurações do Flask
FLASK_ENV=development
FLASK_DEBUG=True
"""
            
            # Salvar arquivo .env
            try:
                with open('.env', 'w', encoding='utf-8') as f:
                    f.write(env_content)
                
                print("\n✅ Configuração de teste criada com sucesso!")
                print("📁 Arquivo .env criado em: backend_flask/.env")
                
                print("\n📋 Informações da conta de teste:")
                print(f"   Email: {sender_email}")
                print(f"   Senha: {sender_password}")
                print(f"   Servidor: {smtp_server}:{smtp_port}")
                
                print("\n⚠️  IMPORTANTE:")
                print("- Este é um email de TESTE - não envia emails reais")
                print("- Para produção, configure um email real (Gmail, Outlook, etc.)")
                print("- Use o script setup_email_config.py para configurar email real")
                
                print("\n📋 Próximos passos:")
                print("1. Reinicie o servidor Flask")
                print("2. Teste o envio de email através da interface administrativa")
                print("3. Os emails aparecerão no painel do Ethereal Email")
                
                return True
                
            except Exception as e:
                print(f"❌ Erro ao criar arquivo .env: {str(e)}")
                return False
                
        else:
            print(f"❌ Erro ao criar conta de teste: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Erro de conexão: {str(e)}")
        print("\n💡 Alternativa: Configure manualmente um email real")
        print("Execute: python setup_email_config.py")
        return False

def main():
    """Função principal"""
    print("🚀 Configurador do Sistema de Email de Teste - Universidade Moderna")
    print("=" * 60)
    
    # Verificar se já existe arquivo .env
    if os.path.exists('.env'):
        print("⚠️  Arquivo .env já existe!")
        overwrite = input("Deseja sobrescrever? (s/N): ").strip().lower()
        if overwrite != 's':
            print("❌ Configuração cancelada.")
            return
    
    # Criar configuração de teste
    if create_test_email_config():
        print("\n🎉 Configuração de teste concluída com sucesso!")
    else:
        print("\n❌ Configuração falhou. Tente novamente.")

if __name__ == "__main__":
    main()
