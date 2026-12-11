#!/usr/bin/env python3
"""
Script para criar arquivo .env com configurações de email de teste
"""

def create_env_file():
    """Cria arquivo .env com configurações de email de teste"""
    
    env_content = """# Configurações de Email SMTP (TESTE)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SENDER_EMAIL=charabia001@gmail.com
SENDER_PASSWORD=namfantchecarlos07102006
SENDER_NAME=Liceu Politécnico SOS (Teste)

# Configurações do Flask
FLASK_ENV=development
FLASK_DEBUG=True
"""
    
    try:
        with open('.env', 'w', encoding='utf-8') as f:
            f.write(env_content)
        
        print("✅ Arquivo .env criado com sucesso!")
        print("📁 Localização: backend_flask/.env")
        print("\n📋 Configurações atuais:")
        print("   SMTP_SERVER=smtp.gmail.com")
        print("   SMTP_PORT=587")
        print("   SENDER_EMAIL=charabia001@gmail.com")
        print("   SENDER_PASSWORD=namfantchecarlos07102006")
        print("   SENDER_NAME=Liceu Politécnico SOS (Teste)")
        
        print("\n⚠️  IMPORTANTE:")
        print("- Estas são configurações de TESTE")
        print("- Para usar email real, edite o arquivo .env")
        print("- Configure SENDER_EMAIL e SENDER_PASSWORD com credenciais válidas")
        
        return True
        
    except Exception as e:
        print(f"❌ Erro ao criar arquivo .env: {str(e)}")
        return False

if __name__ == "__main__":
    print("🔧 Criando arquivo .env...")
    create_env_file()
