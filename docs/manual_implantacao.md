# Manual de Implantação e Utilização - Website da Universidade

## 1. Requisitos de Infraestrutura

### 1.1 Requisitos de Hardware
- Servidor com no mínimo 2 CPUs e 4GB de RAM
- Espaço em disco: mínimo de 20GB (recomendado 50GB para crescimento)
- Conexão de rede estável

### 1.2 Requisitos de Software
- Sistema Operacional: Linux (Ubuntu 20.04 LTS ou superior recomendado)
- Java 17 ou superior
- MySQL 8.0 ou superior
- Node.js 16 ou superior
- Servidor web: Apache ou Nginx
- Certificado SSL (Let's Encrypt ou similar)

### 1.3 Requisitos de Rede
- Domínio registrado
- Certificado SSL/TLS
- Firewall configurado para permitir tráfego HTTP (80) e HTTPS (443)

## 2. Instruções de Implantação

### 2.1 Configuração do Banco de Dados
1. Instalar MySQL:
   ```bash
   sudo apt update
   sudo apt install mysql-server
   ```

2. Configurar segurança do MySQL:
   ```bash
   sudo mysql_secure_installation
   ```

3. Criar banco de dados e usuário:
   ```sql
   CREATE DATABASE universidade_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'universidade_user'@'localhost' IDENTIFIED BY 'senha_segura';
   GRANT ALL PRIVILEGES ON universidade_db.* TO 'universidade_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

### 2.2 Implantação do Backend (Spring Boot)
1. Instalar Java:
   ```bash
   sudo apt install openjdk-17-jdk
   ```

2. Copiar o arquivo JAR para o servidor:
   ```bash
   scp universidade-backend.jar usuario@servidor:/caminho/para/aplicacao/
   ```

3. Configurar arquivo de propriedades:
   ```bash
   nano application.properties
   ```
   
   Conteúdo do arquivo:
   ```properties
   # Configurações do Banco de Dados
   spring.datasource.url=jdbc:mysql://localhost:3306/universidade_db?useSSL=false&serverTimezone=UTC
   spring.datasource.username=universidade_user
   spring.datasource.password=senha_segura
   
   # Configurações JPA/Hibernate
   spring.jpa.hibernate.ddl-auto=update
   spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
   
   # Configurações JWT
   jwt.secret=chave_secreta_muito_longa_e_segura
   jwt.expiration=86400000
   
   # Configurações de Upload
   spring.servlet.multipart.max-file-size=10MB
   spring.servlet.multipart.max-request-size=10MB
   file.upload-dir=/caminho/para/uploads
   
   # Configurações de Servidor
   server.port=8080
   ```

4. Criar script de serviço:
   ```bash
   sudo nano /etc/systemd/system/universidade-backend.service
   ```
   
   Conteúdo do arquivo:
   ```
   [Unit]
   Description=Universidade Backend Service
   After=network.target
   
   [Service]
   User=usuario
   WorkingDirectory=/caminho/para/aplicacao
   ExecStart=/usr/bin/java -jar universidade-backend.jar
   SuccessExitStatus=143
   TimeoutStopSec=10
   Restart=on-failure
   RestartSec=5
   
   [Install]
   WantedBy=multi-user.target
   ```

5. Habilitar e iniciar o serviço:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable universidade-backend.service
   sudo systemctl start universidade-backend.service
   ```

6. Verificar status do serviço:
   ```bash
   sudo systemctl status universidade-backend.service
   ```

### 2.3 Implantação do Frontend (React)
1. Instalar Node.js e npm:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
   sudo apt install -y nodejs
   ```

2. Instalar servidor web (Nginx):
   ```bash
   sudo apt install nginx
   ```

3. Copiar os arquivos de build para o servidor:
   ```bash
   scp -r build/* usuario@servidor:/var/www/universidade/
   ```

4. Configurar Nginx:
   ```bash
   sudo nano /etc/nginx/sites-available/universidade
   ```
   
   Conteúdo do arquivo:
   ```
   server {
       listen 80;
       server_name seu-dominio.com www.seu-dominio.com;
       
       location / {
           root /var/www/universidade;
           try_files $uri $uri/ /index.html;
           index index.html;
       }
       
       location /api {
           proxy_pass http://localhost:8080;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

5. Ativar o site e reiniciar Nginx:
   ```bash
   sudo ln -s /etc/nginx/sites-available/universidade /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

6. Configurar HTTPS com Certbot:
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d seu-dominio.com -d www.seu-dominio.com
   ```

### 2.4 Configuração de Diretório de Uploads
1. Criar diretório para uploads:
   ```bash
   sudo mkdir -p /caminho/para/uploads
   sudo chown -R usuario:usuario /caminho/para/uploads
   sudo chmod -R 755 /caminho/para/uploads
   ```

## 3. Manutenção e Backup

### 3.1 Backup do Banco de Dados
1. Criar script de backup:
   ```bash
   nano backup_db.sh
   ```
   
   Conteúdo do script:
   ```bash
   #!/bin/bash
   DATE=$(date +%Y-%m-%d)
   BACKUP_DIR="/caminho/para/backups"
   
   # Criar diretório de backup se não existir
   mkdir -p $BACKUP_DIR
   
   # Realizar backup
   mysqldump -u universidade_user -p'senha_segura' universidade_db > $BACKUP_DIR/universidade_db_$DATE.sql
   
   # Comprimir backup
   gzip $BACKUP_DIR/universidade_db_$DATE.sql
   
   # Manter apenas os últimos 30 backups
   find $BACKUP_DIR -name "universidade_db_*.sql.gz" -type f -mtime +30 -delete
   ```

2. Tornar o script executável:
   ```bash
   chmod +x backup_db.sh
   ```

3. Configurar cron para executar o backup diariamente:
   ```bash
   crontab -e
   ```
   
   Adicionar a linha:
   ```
   0 2 * * * /caminho/para/backup_db.sh
   ```

### 3.2 Backup de Arquivos de Upload
1. Criar script de backup:
   ```bash
   nano backup_uploads.sh
   ```
   
   Conteúdo do script:
   ```bash
   #!/bin/bash
   DATE=$(date +%Y-%m-%d)
   BACKUP_DIR="/caminho/para/backups"
   
   # Criar diretório de backup se não existir
   mkdir -p $BACKUP_DIR
   
   # Realizar backup
   tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /caminho/para/uploads
   
   # Manter apenas os últimos 7 backups
   find $BACKUP_DIR -name "uploads_*.tar.gz" -type f -mtime +7 -delete
   ```

2. Tornar o script executável:
   ```bash
   chmod +x backup_uploads.sh
   ```

3. Configurar cron para executar o backup semanalmente:
   ```bash
   crontab -e
   ```
   
   Adicionar a linha:
   ```
   0 3 * * 0 /caminho/para/backup_uploads.sh
   ```

### 3.3 Monitoramento
1. Instalar ferramentas de monitoramento:
   ```bash
   sudo apt install htop iotop
   ```

2. Monitorar logs do backend:
   ```bash
   sudo journalctl -u universidade-backend.service -f
   ```

3. Monitorar logs do Nginx:
   ```bash
   sudo tail -f /var/log/nginx/access.log
   sudo tail -f /var/log/nginx/error.log
   ```

## 4. Atualização do Sistema

### 4.1 Atualização do Backend
1. Parar o serviço:
   ```bash
   sudo systemctl stop universidade-backend.service
   ```

2. Fazer backup do JAR atual:
   ```bash
   cp universidade-backend.jar universidade-backend.jar.bak
   ```

3. Copiar o novo JAR:
   ```bash
   scp universidade-backend.jar usuario@servidor:/caminho/para/aplicacao/
   ```

4. Iniciar o serviço:
   ```bash
   sudo systemctl start universidade-backend.service
   ```

### 4.2 Atualização do Frontend
1. Copiar os novos arquivos de build:
   ```bash
   scp -r build/* usuario@servidor:/var/www/universidade/
   ```

2. Limpar cache do navegador ou forçar atualização no código.

## 5. Resolução de Problemas Comuns

### 5.1 Backend não inicia
1. Verificar logs:
   ```bash
   sudo journalctl -u universidade-backend.service -n 100
   ```

2. Verificar configurações:
   ```bash
   cat application.properties
   ```

3. Verificar conectividade com o banco de dados:
   ```bash
   mysql -u universidade_user -p'senha_segura' -e "SHOW DATABASES;"
   ```

### 5.2 Problemas de Upload
1. Verificar permissões do diretório:
   ```bash
   ls -la /caminho/para/uploads
   ```

2. Verificar espaço em disco:
   ```bash
   df -h
   ```

### 5.3 Problemas de Frontend
1. Verificar logs do Nginx:
   ```bash
   sudo tail -f /var/log/nginx/error.log
   ```

2. Verificar configuração do Nginx:
   ```bash
   sudo nginx -t
   ```

3. Verificar console do navegador para erros JavaScript.

## 6. Contato e Suporte
Para suporte técnico, entre em contato através do email: suporte@universidade.pt
