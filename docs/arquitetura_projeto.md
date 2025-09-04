# Arquitetura do Projeto - Website Universidade

## 1. Visão Geral da Arquitetura

O projeto seguirá uma arquitetura de aplicação web moderna, com separação clara entre frontend e backend:

- **Frontend**: Aplicação React.js com Tailwind CSS
- **Backend**: API RESTful com Spring Boot e MySQL
- **Autenticação**: JWT (JSON Web Tokens)
- **Armazenamento de arquivos**: Sistema de ficheiros local (com possibilidade de migração para Amazon S3)

Esta arquitetura permite:
- Desenvolvimento independente das camadas
- Escalabilidade horizontal
- Manutenção simplificada
- Experiência de utilizador rica e responsiva

## 2. Estrutura do Projeto

```
projeto-universidade/
├── docs/                       # Documentação do projeto
├── backend/                    # Aplicação Spring Boot
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/universidade/
│   │   │   │   ├── config/     # Configurações (segurança, CORS, etc.)
│   │   │   │   ├── controller/ # Controladores REST
│   │   │   │   ├── dto/        # Objetos de transferência de dados
│   │   │   │   ├── exception/  # Tratamento de exceções
│   │   │   │   ├── model/      # Entidades JPA
│   │   │   │   ├── repository/ # Repositórios Spring Data
│   │   │   │   ├── security/   # Configuração de segurança e JWT
│   │   │   │   ├── service/    # Lógica de negócio
│   │   │   │   └── util/       # Classes utilitárias
│   │   │   └── resources/
│   │   │       ├── application.properties # Configurações da aplicação
│   │   │       └── static/     # Recursos estáticos
│   │   └── test/               # Testes unitários e de integração
│   ├── pom.xml                 # Dependências Maven
│   └── README.md               # Documentação específica do backend
│
└── frontend/                   # Aplicação React
    ├── public/                 # Arquivos públicos
    ├── src/
    │   ├── assets/             # Imagens, fontes, etc.
    │   ├── components/         # Componentes reutilizáveis
    │   │   ├── common/         # Componentes comuns (botões, inputs, etc.)
    │   │   ├── layout/         # Componentes de layout (header, footer, etc.)
    │   │   └── specific/       # Componentes específicos de páginas
    │   ├── contexts/           # Contextos React (autenticação, etc.)
    │   ├── hooks/              # Hooks personalizados
    │   ├── pages/              # Páginas da aplicação
    │   │   ├── public/         # Páginas da área pública
    │   │   └── admin/          # Páginas da área administrativa
    │   ├── services/           # Serviços de API
    │   ├── utils/              # Funções utilitárias
    │   ├── App.js              # Componente principal
    │   ├── index.js            # Ponto de entrada
    │   └── routes.js           # Configuração de rotas
    ├── package.json            # Dependências npm
    ├── tailwind.config.js      # Configuração do Tailwind CSS
    └── README.md               # Documentação específica do frontend
```

## 3. Tecnologias Selecionadas

### 3.1. Backend

#### Framework Principal
- **Spring Boot 3.x**: Framework Java para desenvolvimento de aplicações web
  - Spring Web: Para criação de APIs REST
  - Spring Security: Para autenticação e autorização
  - Spring Data JPA: Para acesso a dados com Hibernate
  - Spring Mail: Para envio de emails

#### Banco de Dados
- **MySQL 8.x**: Sistema de gerenciamento de banco de dados relacional

#### Segurança
- **JWT (jjwt)**: Para autenticação stateless
- **BCrypt**: Para hash de senhas
- **Spring Security**: Para controle de acesso e proteção contra ataques

#### Outras Bibliotecas
- **ModelMapper**: Para mapeamento entre entidades e DTOs
- **Apache Commons**: Para operações utilitárias
- **Lombok**: Para redução de código boilerplate
- **Swagger/OpenAPI**: Para documentação da API

### 3.2. Frontend

#### Framework Principal
- **React 18.x**: Biblioteca JavaScript para construção de interfaces
- **React Router 6.x**: Para navegação entre páginas

#### Estilização
- **Tailwind CSS 3.x**: Framework CSS utilitário
- **Headless UI**: Componentes acessíveis sem estilo predefinido

#### Gerenciamento de Estado
- **React Query**: Para gerenciamento de estado do servidor e cache
- **Context API**: Para estado global da aplicação

#### Formulários
- **Formik**: Para gerenciamento de formulários
- **Yup**: Para validação de esquemas

#### Outras Bibliotecas
- **Axios**: Para requisições HTTP
- **Chart.js/React-Chartjs-2**: Para visualizações gráficas
- **React-Toastify**: Para notificações
- **CKEditor 5**: Para edição de conteúdo rico
- **React-Dropzone**: Para upload de arquivos
- **Day.js**: Para manipulação de datas

## 4. Modelo de Dados

### 4.1. Entidades Principais

#### User (Utilizador)
- id: Long (PK)
- username: String
- password: String (hash BCrypt)
- email: String
- fullName: String
- role: Enum (ADMIN, EDITOR)
- active: Boolean
- createdAt: LocalDateTime
- updatedAt: LocalDateTime

#### Course (Curso)
- id: Long (PK)
- name: String
- description: Text
- curriculum: Text
- department: String
- imageUrl: String
- active: Boolean
- createdAt: LocalDateTime
- updatedAt: LocalDateTime
- createdBy: User (FK)

#### Application (Candidatura)
- id: Long (PK)
- applicationCode: String (gerado automaticamente)
- fullName: String
- birthDate: LocalDate
- email: String
- phone: String
- course: Course (FK)
- idDocumentUrl: String
- photoUrl: String
- certificateUrl: String
- status: Enum (PENDING, APPROVED, REJECTED)
- comments: Text
- createdAt: LocalDateTime
- updatedAt: LocalDateTime

#### News (Notícia)
- id: Long (PK)
- title: String
- content: Text
- imageUrl: String
- publishDate: LocalDateTime
- category: String
- featured: Boolean
- author: User (FK)
- createdAt: LocalDateTime
- updatedAt: LocalDateTime

#### Event (Evento)
- id: Long (PK)
- title: String
- description: Text
- location: String
- startDate: LocalDateTime
- endDate: LocalDateTime
- imageUrl: String
- registrationUrl: String (opcional)
- author: User (FK)
- createdAt: LocalDateTime
- updatedAt: LocalDateTime

#### ContactMessage (Mensagem de Contacto)
- id: Long (PK)
- name: String
- email: String
- subject: String
- message: Text
- read: Boolean
- createdAt: LocalDateTime
- respondedAt: LocalDateTime (opcional)
- response: Text (opcional)

#### SiteConfiguration (Configuração do Site)
- id: Long (PK)
- siteName: String
- logoUrl: String
- contactEmail: String
- contactPhone: String
- address: String
- socialMediaLinks: JSON
- aboutText: Text
- updatedAt: LocalDateTime
- updatedBy: User (FK)

### 4.2. Relacionamentos

- Um **User** pode criar/editar múltiplos **Courses**, **News** e **Events**
- Um **Course** pode ter múltiplas **Applications**
- Uma **Application** está associada a um único **Course**
- Um **User** pode responder a múltiplas **ContactMessages**
- Um **User** pode atualizar **SiteConfiguration**

## 5. APIs REST

### 5.1. Endpoints Públicos

#### Cursos
- `GET /api/courses` - Listar todos os cursos ativos
- `GET /api/courses/{id}` - Obter detalhes de um curso específico

#### Notícias e Eventos
- `GET /api/news` - Listar notícias (com paginação e filtros)
- `GET /api/news/{id}` - Obter detalhes de uma notícia
- `GET /api/events` - Listar eventos (com paginação e filtros)
- `GET /api/events/{id}` - Obter detalhes de um evento

#### Candidaturas
- `POST /api/applications` - Submeter uma candidatura
- `GET /api/applications/status/{code}` - Verificar status de candidatura por código

#### Contacto
- `POST /api/contact` - Enviar mensagem de contacto
- `GET /api/site-info` - Obter informações básicas do site

### 5.2. Endpoints Administrativos

#### Autenticação
- `POST /api/auth/login` - Autenticar utilizador
- `POST /api/auth/refresh` - Renovar token JWT
- `POST /api/auth/logout` - Invalidar token (opcional)

#### Gestão de Utilizadores
- `GET /api/admin/users` - Listar utilizadores
- `POST /api/admin/users` - Criar utilizador
- `PUT /api/admin/users/{id}` - Atualizar utilizador
- `DELETE /api/admin/users/{id}` - Desativar utilizador
- `PUT /api/admin/users/{id}/password` - Alterar senha

#### Gestão de Cursos
- `POST /api/admin/courses` - Criar curso
- `PUT /api/admin/courses/{id}` - Atualizar curso
- `DELETE /api/admin/courses/{id}` - Desativar curso
- `PUT /api/admin/courses/{id}/status` - Ativar/desativar curso

#### Gestão de Notícias e Eventos
- `POST /api/admin/news` - Criar notícia
- `PUT /api/admin/news/{id}` - Atualizar notícia
- `DELETE /api/admin/news/{id}` - Remover notícia
- `POST /api/admin/events` - Criar evento
- `PUT /api/admin/events/{id}` - Atualizar evento
- `DELETE /api/admin/events/{id}` - Remover evento

#### Gestão de Candidaturas
- `GET /api/admin/applications` - Listar candidaturas (com filtros)
- `GET /api/admin/applications/{id}` - Obter detalhes de candidatura
- `PUT /api/admin/applications/{id}/status` - Atualizar status de candidatura
- `POST /api/admin/applications/{id}/message` - Enviar mensagem ao candidato
- `GET /api/admin/applications/export` - Exportar candidaturas (CSV/Excel)

#### Gestão de Mensagens de Contacto
- `GET /api/admin/contact-messages` - Listar mensagens
- `GET /api/admin/contact-messages/{id}` - Obter detalhes de mensagem
- `PUT /api/admin/contact-messages/{id}/read` - Marcar como lida
- `POST /api/admin/contact-messages/{id}/response` - Responder mensagem

#### Configurações do Site
- `GET /api/admin/site-config` - Obter configurações
- `PUT /api/admin/site-config` - Atualizar configurações

#### Upload de Arquivos
- `POST /api/admin/upload` - Upload de arquivo
- `DELETE /api/admin/upload/{filename}` - Remover arquivo

#### Dashboard
- `GET /api/admin/dashboard/stats` - Estatísticas gerais
- `GET /api/admin/dashboard/applications-by-course` - Candidaturas por curso
- `GET /api/admin/dashboard/applications-timeline` - Candidaturas por período

## 6. Segurança

### 6.1. Autenticação e Autorização

- Autenticação baseada em JWT
- Tokens com expiração curta (15-30 minutos)
- Refresh tokens para renovação automática
- Armazenamento seguro de tokens no localStorage ou cookies HttpOnly
- Roles e permissões para controle de acesso granular

### 6.2. Proteção de Dados

- Senhas armazenadas com hash BCrypt
- HTTPS em todas as comunicações
- Validação de dados em frontend e backend
- Sanitização de inputs para prevenir XSS
- CSRF tokens para formulários críticos
- Rate limiting para endpoints sensíveis

### 6.3. Segurança de Arquivos

- Validação de tipos de arquivo permitidos
- Limitação de tamanho de uploads
- Geração de nomes de arquivo aleatórios
- Verificação de conteúdo de arquivos
- Armazenamento em diretório seguro fora da raiz web

## 7. Considerações de Desempenho

- Paginação para listagens extensas
- Caching de dados frequentemente acessados
- Lazy loading de imagens e componentes
- Compressão de recursos estáticos
- Otimização de consultas ao banco de dados
- Indexação adequada de tabelas

## 8. Estratégia de Desenvolvimento

1. Desenvolvimento do backend com endpoints mockados
2. Criação do frontend com dados simulados
3. Integração gradual entre frontend e backend
4. Testes de integração e ajustes
5. Implementação de funcionalidades avançadas
6. Testes de usabilidade e performance
7. Preparação para implantação

Esta arquitetura foi projetada para atender todos os requisitos funcionais e técnicos do projeto, garantindo uma base sólida para o desenvolvimento e manutenção futura do website universitário.
