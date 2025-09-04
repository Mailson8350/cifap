# Sistema de Gestão Universitária

Sistema web completo para gestão universitária, desenvolvido com Spring Boot e React.

## 🚀 Tecnologias

### Backend
- Java 17
- Spring Boot 3.1.0
- Spring Security + JWT
- Spring Data JPA
- MySQL 8
- Redis (Cache)
- Maven

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Radix UI
- React Hook Form
- Recharts

## 📋 Pré-requisitos

- Docker
- Docker Compose

## 🔧 Instalação e Execução

1. Clone o repositório:
```bash
git clone [URL_DO_REPOSITORIO]
cd universidade
```

2. Inicie o ambiente de desenvolvimento:
```bash
./start-dev.sh
```

O script irá:
- Verificar os pré-requisitos
- Construir e iniciar todos os containers
- Verificar o status dos serviços
- Mostrar as URLs de acesso

## 🌐 Acessando o Sistema

Após a inicialização, você pode acessar:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8080
- Adminer (Gerenciamento do BD): http://localhost:8081
  - Sistema: MySQL
  - Servidor: db
  - Usuário: root
  - Senha: root
  - Base de dados: universidade_db

## 🛠️ Desenvolvimento

### Estrutura do Projeto
```
.
├── backend/               # Aplicação Spring Boot
├── frontend/             # Aplicação React
├── docker-compose.yml    # Configuração dos containers
└── start-dev.sh         # Script de inicialização
```

### Comandos Úteis

- Iniciar o ambiente: `./start-dev.sh`
- Parar o ambiente: `docker-compose down`
- Logs dos containers: `docker-compose logs -f [serviço]`
- Reiniciar um serviço: `docker-compose restart [serviço]`

## 📝 Documentação

- Swagger UI: http://localhost:8080/swagger-ui.html
- API Docs: http://localhost:8080/v3/api-docs

## 🔐 Segurança

- Todas as senhas e chaves sensíveis estão em variáveis de ambiente
- Autenticação via JWT
- CORS configurado apenas para domínios permitidos
- Dados sensíveis criptografados no banco

## 🤝 Contribuindo

1. Fork o projeto
2. Crie sua branch: `git checkout -b feature/nova-funcionalidade`
3. Commit suas mudanças: `git commit -m 'Adiciona nova funcionalidade'`
4. Push para a branch: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
