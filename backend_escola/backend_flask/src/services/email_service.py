import smtplib
import ssl
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
import os
from typing import Optional, Dict, Any
import logging
from dotenv import load_dotenv
from src.database import db
from src.models.institutional_info import InstitutionalInfo
from src.models.theme import Theme
from src.models.email_settings import EmailSettings

# Carregar variáveis de ambiente do arquivo .env
load_dotenv()

class EmailService:
    def __init__(self):
        # Configurações padrão (podem ser sobrescritas pelo DB)
        self.smtp_server = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
        self.smtp_port = int(os.getenv('SMTP_PORT', '587'))
        self.sender_email = os.getenv('SENDER_EMAIL', '')
        self.sender_password = os.getenv('SENDER_PASSWORD', '')
        self.sender_name = os.getenv('SENDER_NAME', 'Instituição')
        self.backend_origin = os.getenv('BACKEND_ORIGIN', 'http://localhost:5000')

        # Tentar carregar configurações do banco
        try:
            settings = EmailSettings.query.first()
            if settings:
                self.smtp_server = settings.smtp_server or self.smtp_server
                self.smtp_port = int(settings.smtp_port or self.smtp_port)
                self.sender_email = settings.sender_email or self.sender_email
                # Não exponha senha; apenas use se existir
                if settings.sender_password:
                    self.sender_password = settings.sender_password
                self.sender_name = settings.sender_name or self.sender_name
        except Exception:
            # DB pode não estar disponível durante inicialização ou migração
            pass
        
        # Verificar se as credenciais estão configuradas
        if not self.sender_email or not self.sender_password:
            self.logger = logging.getLogger(__name__)
            self.logger.warning("Credenciais de email não configuradas. Configure as variáveis de ambiente SENDER_EMAIL e SENDER_PASSWORD.")
        
        # Configurar logging
        logging.basicConfig(level=logging.INFO)
        self.logger = logging.getLogger(__name__)
    
    def send_email(self, to_email: str, subject: str, message: str, 
                   reply_to: Optional[str] = None) -> Dict[str, Any]:
        """
        Envia um email
        
        Args:
            to_email: Email do destinatário
            subject: Assunto do email
            message: Conteúdo da mensagem
            reply_to: Email para resposta (opcional)
            
        Returns:
            Dict com resultado do envio
        """
        # Verificar se as credenciais estão configuradas
        if not self.sender_email or not self.sender_password:
            error_msg = "Credenciais de email não configuradas. Configure as variáveis de ambiente SENDER_EMAIL e SENDER_PASSWORD."
            self.logger.error(error_msg)
            return {
                'success': False,
                'error': error_msg,
                'to_email': to_email
            }
        
        try:
            # Criar mensagem
            msg = MIMEMultipart()
            msg['From'] = f"{self.sender_name} <{self.sender_email}>"
            msg['To'] = to_email
            msg['Subject'] = subject
            
            # Adicionar email de resposta se fornecido
            if reply_to:
                msg['Reply-To'] = reply_to
            
            # Adicionar corpo da mensagem
            msg.attach(MIMEText(message, 'html'))
            
            # Conectar ao servidor SMTP
            context = ssl.create_default_context()
            
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls(context=context)
                server.login(self.sender_email, self.sender_password)
                
                # Enviar email
                text = msg.as_string()
                server.sendmail(self.sender_email, to_email, text)
            
            self.logger.info(f"Email enviado com sucesso para {to_email}")
            
            return {
                'success': True,
                'message': 'Email enviado com sucesso',
                'to_email': to_email,
                'subject': subject
            }
            
        except smtplib.SMTPAuthenticationError:
            error_msg = "Erro de autenticação SMTP. Para usar Gmail, você precisa: 1) Ativar verificação em duas etapas, 2) Criar uma senha de app. Configure as credenciais corretas no arquivo .env"
            self.logger.error(error_msg)
            return {
                'success': False,
                'error': error_msg,
                'to_email': to_email
            }
            
        except smtplib.SMTPRecipientsRefused:
            error_msg = f"Email do destinatário inválido: {to_email}"
            self.logger.error(error_msg)
            return {
                'success': False,
                'error': error_msg,
                'to_email': to_email
            }
            
        except smtplib.SMTPServerDisconnected:
            error_msg = "Servidor SMTP desconectado"
            self.logger.error(error_msg)
            return {
                'success': False,
                'error': error_msg,
                'to_email': to_email
            }
            
        except Exception as e:
            error_msg = f"Erro ao enviar email: {str(e)}"
            self.logger.error(error_msg)
            return {
                'success': False,
                'error': error_msg,
                'to_email': to_email
            }
    
    def send_contact_response(self, contact_email: str, contact_name: str, 
                            original_subject: str, response_subject: str, 
                            response_message: str, original_date: str = None) -> Dict[str, Any]:
        """
        Envia resposta a uma mensagem de contacto
        
        Args:
            contact_email: Email do contacto
            contact_name: Nome do contacto
            original_subject: Assunto original da mensagem
            response_subject: Assunto da resposta
            response_message: Mensagem de resposta
            
        Returns:
            Dict com resultado do envio
        """
        # Criar template HTML para a resposta
        # Obter dados institucionais e tema
        institution_name = 'Instituição'
        contact_email_display = ''
        primary_color = '#1e3a8a'
        secondary_color = '#7c3aed'
        logo_url = None
        try:
            info = InstitutionalInfo.query.first()
            if info:
                institution_name = info.institution_name or institution_name
                contact_email_display = info.contact_email or ''
        except Exception:
            pass
        try:
            theme = Theme.query.first()
            if theme:
                primary_color = theme.primary_color or primary_color
                secondary_color = theme.secondary_color or secondary_color
                logo_url = theme.logo_url
                if logo_url and logo_url.startswith('/uploads'):
                    logo_url = f"{self.backend_origin}{logo_url}"
        except Exception:
            pass

        html_message = f"""
        <html>
        <head>
            <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        </head>
        <body style="margin:0;padding:0;background-color:#f6f7f9;font-family:Arial,Helvetica,sans-serif;color:#333;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f6f7f9;padding:24px 0;">
                <tr>
                    <td align="center">
                        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.06);">
                            <tr>
                                <td style="background:{primary_color};color:#ffffff;padding:24px;text-align:center;">
                                    {f'<img src="{logo_url}" alt="{institution_name}" style="max-height:48px;display:block;margin:0 auto 8px;" />' if logo_url else ''}
                                    <h1 style="margin:0;font-size:20px;line-height:28px;">{institution_name}</h1>
                                    <p style="margin:6px 0 0;font-size:14px;opacity:0.9;">Resposta ao seu contacto</p>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding:24px;">
                                    <p style="margin:0 0 12px;">Olá {contact_name},</p>
                                    <p style="margin:0 0 16px;">Obrigado pelo seu contacto. Segue a nossa resposta:</p>
                                    <div style="background-color:#f9fafb;border-left:4px solid {primary_color};padding:16px;border-radius:6px;margin:16px 0;">
                                        {response_message.replace(chr(10), '<br>')}
                                    </div>
                                    <div style="background-color:#f9fafb;border-left:4px solid {secondary_color};padding:12px;border-radius:6px;margin:16px 0;">
                                        <strong>Mensagem original:</strong><br>
                                        <strong>Assunto:</strong> {original_subject}<br>
                                        <strong>Data:</strong> {original_date if original_date else 'Data não disponível'}
                                    </div>
                                    <p style="margin:0 0 16px;">Se tiver mais questões, não hesite em contactar-nos novamente.</p>
                                    <p style="margin:0;">Atenciosamente,<br>
                                    <strong>Equipa do {institution_name}</strong></p>
                                </td>
                            </tr>
                            <tr>
                                <td style="background:#f3f4f6;padding:16px;text-align:center;font-size:12px;color:#666;">
                                    <p style="margin:0;">Este email foi enviado automaticamente. Por favor, não responda a este email.</p>
                                    {f'<p style="margin:4px 0 0;">Contacto: {contact_email_display}</p>' if contact_email_display else ''}
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </body>
        </html>
        """
        
        return self.send_email(
            to_email=contact_email,
            subject=response_subject,
            message=html_message,
            reply_to=self.sender_email
        )
    
    def test_connection(self) -> Dict[str, Any]:
        """
        Testa a conexão com o servidor SMTP
        
        Returns:
            Dict com resultado do teste
        """
        # Verificar se as credenciais estão configuradas
        if not self.sender_email or not self.sender_password:
            return {
                'success': False,
                'error': 'Credenciais de email não configuradas. Configure as variáveis de ambiente SENDER_EMAIL e SENDER_PASSWORD.'
            }
        
        try:
            context = ssl.create_default_context()
            
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls(context=context)
                server.login(self.sender_email, self.sender_password)
            
            return {
                'success': True,
                'message': 'Conexão SMTP testada com sucesso'
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': f'Erro ao testar conexão SMTP: {str(e)}'
            } 