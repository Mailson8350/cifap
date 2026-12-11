# 📧 Sistema de Email - Universidade Moderna

Este documento explica como configurar e usar o sistema de email para responder às mensagens de contacto.

## 🚀 Funcionalidades

- ✅ **Envio de emails** para responder às mensagens de contacto
- ✅ **Template HTML profissional** com branding da universidade
- ✅ **Histórico de emails** enviados
- ✅ **Status de envio** (sucesso/erro)
- ✅ **Interface administrativa** integrada
- ✅ **Teste de conexão SMTP**

## ⚙️ Configuração

### 1. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na pasta `backend_flask` com as seguintes variáveis:

```env
# Configurações de Email SMTP
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SENDER_EMAIL=seu-email@gmail.com
SENDER_PASSWORD=sua-senha-de-app
SENDER_NAME=Universidade Moderna
```

### 2. Configurar Gmail (Recomendado)

Para usar Gmail como servidor SMTP:

1. **Ativar verificação em duas etapas:**
   - Vá para https://myaccount.google.com/security
   - Ative a "Verificação em duas etapas"

2. **Criar senha de app:**
   - Vá para https://myaccount.google.com/apppasswords
   - Selecione "Email" como aplicativo
   - Gere uma nova senha
   - Use essa senha no `SENDER_PASSWORD`

### 3. Outros Provedores SMTP

#### Outlook/Hotmail:
```env
SMTP_SERVER=smtp-mail.outlook.com
SMTP_PORT=587
```

#### Yahoo:
```env
SMTP_SERVER=smtp.mail.yahoo.com
SMTP_PORT=587
```

#### Servidor próprio:
```env
SMTP_SERVER=seu-servidor.com
SMTP_PORT=587
```

## 🔧 Instalação

### 1. Instalar Dependências

O sistema usa apenas bibliotecas padrão do Python:
- `smtplib` (incluído no Python)
- `ssl` (incluído no Python)
- `email` (incluído no Python)

### 2. Executar Migrações

O banco de dados será atualizado automaticamente quando o servidor for iniciado.

### 3. Testar Configuração

Execute o script de teste:

```bash
cd backend_flask
python test_email_system.py
```

## 📱 Como Usar

### 1. Interface Administrativa

1. Acesse a página de gestão de contactos:
   ```
   http://localhost:3000/admin/contacto
   ```

2. Para responder a uma mensagem:
   - Clique no ícone de email (📧) na linha da mensagem
   - Preencha o assunto e a mensagem
   - Clique em "Enviar Email"

3. Para ver o histórico de respostas:
   - Clique no ícone de mensagem (💬) na linha da mensagem
   - Visualize todas as respostas enviadas

### 2. API REST

#### Enviar Resposta por Email
```http
POST /api/email/send-response
Content-Type: application/json

{
  "contact_id": 1,
  "subject": "Re: Sua mensagem",
  "message": "Obrigado pelo seu contacto..."
}
```

#### Testar Conexão SMTP
```http
POST /api/email/test-connection
```

#### Buscar Respostas de um Contacto
```http
GET /api/email/responses/{contact_id}
```

#### Buscar Todas as Respostas
```http
GET /api/email/responses?page=1&per_page=20
```

## 🎨 Template de Email

O sistema usa um template HTML profissional que inclui:

- **Cabeçalho** com logo e nome da universidade
- **Saudação personalizada** com o nome do contacto
- **Mensagem de resposta** formatada
- **Referência à mensagem original**
- **Rodapé** com informações da universidade
- **Estilo CSS** responsivo e profissional

### Exemplo de Email Enviado:

```html
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .header { background-color: #1e40af; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .footer { background-color: #f3f4f6; padding: 15px; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Universidade Moderna</h1>
    <p>Resposta ao seu contacto</p>
  </div>
  
  <div class="content">
    <p>Olá João Silva,</p>
    <p>Obrigado pelo seu contacto. Segue a nossa resposta:</p>
    
    <div style="background-color: #f9fafb; padding: 20px; border-radius: 5px;">
      Sua mensagem de resposta aqui...
    </div>
    
    <div class="original-message">
      <strong>Mensagem original:</strong><br>
      <strong>Assunto:</strong> Informações sobre curso<br>
      <strong>Data:</strong> 08/01/2025
    </div>
  </div>
  
  <div class="footer">
    <p>Equipa da Universidade Moderna</p>
  </div>
</body>
</html>
```

## 🔍 Monitoramento

### Logs

O sistema registra logs detalhados:
- Sucesso no envio de emails
- Erros de autenticação SMTP
- Erros de destinatário inválido
- Erros de conexão

### Status de Envio

Cada resposta de email tem um status:
- ✅ **Enviado**: Email enviado com sucesso
- ❌ **Erro**: Falha no envio (com detalhes do erro)

### Histórico

Todas as respostas são armazenadas no banco de dados com:
- Data e hora do envio
- Assunto e mensagem
- Status de envio
- Mensagem de erro (se aplicável)

## 🛠️ Solução de Problemas

### Erro de Autenticação SMTP

**Sintoma:** "Erro de autenticação SMTP. Verifique as credenciais."

**Solução:**
1. Verifique se o email e senha estão corretos
2. Para Gmail, use uma senha de app em vez da senha normal
3. Verifique se a verificação em duas etapas está ativada

### Email do Destinatário Inválido

**Sintoma:** "Email do destinatário inválido"

**Solução:**
1. Verifique se o email do contacto está correto
2. Teste o envio para um email válido

### Servidor SMTP Desconectado

**Sintoma:** "Servidor SMTP desconectado"

**Solução:**
1. Verifique a conectividade com a internet
2. Verifique se o servidor SMTP está acessível
3. Tente usar uma porta diferente (465 para SSL)

### Teste de Conexão

Use o endpoint de teste para verificar a configuração:

```bash
curl -X POST http://localhost:5000/api/email/test-connection
```

## 📊 Estatísticas

O sistema integra-se com as estatísticas de contactos:
- Emails enviados são contabilizados como "Respondidas"
- Status da mensagem é atualizado automaticamente
- Histórico completo de interações

## 🔒 Segurança

- **Senhas de app** para provedores que suportam
- **Conexão TLS** para criptografia
- **Validação de entrada** em todas as APIs
- **Logs de auditoria** para todas as operações

## 🚀 Próximos Passos

Funcionalidades planejadas:
- [ ] Templates de email personalizáveis
- [ ] Envio em massa
- [ ] Agendamento de emails
- [ ] Relatórios de envio
- [ ] Integração com outros provedores de email

---

**Sistema de Email - Universidade Moderna**  
Desenvolvido com ❤️ para facilitar a comunicação com os contactos 