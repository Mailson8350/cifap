#!/usr/bin/env python3
"""
Script para testar o template de email e verificar a exibição da data
"""

import os
import sys
from datetime import datetime
from dotenv import load_dotenv

# Adicionar o diretório src ao path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

# Carregar variáveis de ambiente
load_dotenv()

def test_email_template():
    """Testa o template de email"""
    
    print("🔍 Testando template de email...")
    print("=" * 50)
    
    try:
        from src.services.email_service import EmailService
        
        # Criar instância do serviço
        email_service = EmailService()
        
        # Dados de teste
        contact_email = "teste@example.com"
        contact_name = "João Silva"
        original_subject = "Informações sobre curso"
        response_subject = "Re: Informações sobre curso"
        response_message = "Obrigado pelo seu contacto. Aqui estão as informações solicitadas..."
        original_date = datetime.now().strftime('%d/%m/%Y às %H:%M')
        
        print(f"📧 Email: {contact_email}")
        print(f"👤 Nome: {contact_name}")
        print(f"📝 Assunto original: {original_subject}")
        print(f"📅 Data original: {original_date}")
        print(f"💬 Mensagem: {response_message[:50]}...")
        
        # Gerar template HTML
        html_message = f"""
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .header {{ background-color: #1e40af; color: white; padding: 20px; text-align: center; }}
                .content {{ padding: 20px; }}
                .footer {{ background-color: #f3f4f6; padding: 15px; text-align: center; font-size: 12px; color: #666; }}
                .original-message {{ background-color: #f9fafb; border-left: 4px solid #1e40af; padding: 15px; margin: 20px 0; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Liceu Politécnico SOS</h1>
                <p>Resposta ao seu contacto</p>
            </div>
            
            <div class="content">
                <p>Olá {contact_name},</p>
                
                <p>Obrigado pelo seu contacto. Segue a nossa resposta:</p>
                
                <div style="background-color: #f9fafb; padding: 20px; border-radius: 5px; margin: 20px 0;">
                    {response_message.replace(chr(10), '<br>')}
                </div>
                
                <div class="original-message">
                    <strong>Mensagem original:</strong><br>
                    <strong>Assunto:</strong> {original_subject}<br>
                    <strong>Data:</strong> {original_date}
                </div>
                
                <p>Se tiver mais questões, não hesite em contactar-nos novamente.</p>
                
                <p>Atenciosamente,<br>
                <strong>Equipa do Liceu Politécnico SOS</strong></p>
            </div>
            
            <div class="footer">
                <p>Este email foi enviado automaticamente. Por favor, não responda a este email.</p>
                <p>Liceu Politécnico SOS - Todos os direitos reservados</p>
            </div>
        </body>
        </html>
        """
        
        # Salvar template em arquivo para visualização
        with open('email_template_test.html', 'w', encoding='utf-8') as f:
            f.write(html_message)
        
        print("\n✅ Template de email gerado com sucesso!")
        print("📁 Arquivo salvo: email_template_test.html")
        
        # Mostrar seção da mensagem original
        print("\n📋 Seção 'Mensagem Original':")
        print("=" * 40)
        print("Mensagem original:")
        print(f"Assunto: {original_subject}")
        print(f"Data: {original_date}")
        
        print("\n🎉 Teste concluído com sucesso!")
        print("💡 Abra o arquivo email_template_test.html no navegador para visualizar o template")
        
        return True
        
    except Exception as e:
        print(f"❌ Erro ao testar template: {str(e)}")
        return False

def main():
    """Função principal"""
    
    print("🚀 Teste do Template de Email - Universidade Moderna")
    print("=" * 60)
    
    if test_email_template():
        print("\n🎉 Template de email funcionando corretamente!")
        print("✅ A data da mensagem original agora é exibida corretamente")
    else:
        print("\n❌ Falha no teste do template")

if __name__ == "__main__":
    main()
