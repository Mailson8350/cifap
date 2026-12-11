# Backend Flask - Sistema Universidade

Este é o backend migrado do sistema da universidade, agora utilizando Flask e SQLite.

## Estrutura do Projeto

```
backend_flask/
├── venv/                    # Ambiente virtual Python
├── src/
│   ├── models/             # Modelos SQLAlchemy
│   │   ├── usuario.py
│   │   ├── noticia.py
│   │   ├── evento.py
│   │   ├── curso.py
│   │   ├── candidatura.py
│   │   ├── documento.py
│   │   └── contato.py
│   ├── routes/             # Rotas Flask (blueprints)
│   │   ├── usuario.py
│   │   ├── noticia.py
│   │   ├── evento.py
│   │   ├── curso.py
│   │   ├── candidatura.py
│   │   ├── documento.py
│   │   └── contato.py
│   ├── static/             # Arquivos estáticos do frontend
│   ├── database/
│   │   └── app.db          # Banco de dados SQLite
│   └── main.py             # Arquivo principal da aplicação
└── requirements.txt        # Dependências Python
```

## Configuração e Execução

### 1. Ativar o ambiente virtual
```bash
cd backend_flask
source venv/bin/activate
```

### 2. Instalar dependências (se necessário)
```bash
pip install -r requirements.txt
```

### 3. Executar a aplicação
```bash
python src/main.py
```

A aplicação estará disponível em: http://localhost:5000

## API Endpoints

### Usuários
- `GET /api/usuarios` - Listar usuários
- `POST /api/usuarios` - Criar usuário
- `GET /api/usuarios/{id}` - Obter usuário por ID
- `PUT /api/usuarios/{id}` - Atualizar usuário
- `DELETE /api/usuarios/{id}` - Deletar usuário
- `POST /api/login` - Autenticar usuário

### Notícias
- `GET /api/noticias` - Listar notícias
- `POST /api/noticias` - Criar notícia
- `GET /api/noticias/{id}` - Obter notícia por ID
- `PUT /api/noticias/{id}` - Atualizar notícia
- `DELETE /api/noticias/{id}` - Deletar notícia
- `GET /api/noticias/publicadas` - Listar notícias publicadas

### Eventos
- `GET /api/eventos` - Listar eventos
- `POST /api/eventos` - Criar evento
- `GET /api/eventos/{id}` - Obter evento por ID
- `PUT /api/eventos/{id}` - Atualizar evento
- `DELETE /api/eventos/{id}` - Deletar evento
- `GET /api/eventos/proximos` - Listar eventos futuros

### Cursos
- `GET /api/cursos` - Listar cursos
- `POST /api/cursos` - Criar curso
- `GET /api/cursos/{id}` - Obter curso por ID
- `PUT /api/cursos/{id}` - Atualizar curso
- `DELETE /api/cursos/{id}` - Deletar curso
- `GET /api/cursos/ativos` - Listar cursos ativos
- `GET /api/cursos/areas` - Listar áreas de cursos

### Candidaturas
- `GET /api/candidaturas` - Listar candidaturas
- `POST /api/candidaturas` - Criar candidatura
- `GET /api/candidaturas/{id}` - Obter candidatura por ID
- `PUT /api/candidaturas/{id}` - Atualizar candidatura
- `DELETE /api/candidaturas/{id}` - Deletar candidatura
- `PUT /api/candidaturas/{id}/status` - Atualizar status da candidatura
- `GET /api/candidaturas/estatisticas` - Obter estatísticas

### Documentos
- `GET /api/documentos` - Listar documentos
- `POST /api/documentos` - Criar documento
- `GET /api/documentos/{id}` - Obter documento por ID
- `PUT /api/documentos/{id}` - Atualizar documento
- `DELETE /api/documentos/{id}` - Deletar documento
- `GET /api/candidaturas/{id}/documentos` - Listar documentos de uma candidatura
- `GET /api/documentos/tipos` - Listar tipos de documentos

### Contatos
- `GET /api/contatos` - Listar contatos
- `POST /api/contatos` - Criar contato
- `GET /api/contatos/{id}` - Obter contato por ID
- `PUT /api/contatos/{id}` - Atualizar contato
- `DELETE /api/contatos/{id}` - Deletar contato
- `PUT /api/contatos/{id}/status` - Atualizar status do contato
- `GET /api/contatos/novos` - Listar contatos novos
- `GET /api/contatos/estatisticas` - Obter estatísticas

## Usuário Padrão

O sistema cria automaticamente um usuário administrador:
- **Email:** admin@universidade.com
- **Senha:** admin123

## Banco de Dados

O sistema utiliza SQLite como banco de dados, que é criado automaticamente na primeira execução. O arquivo do banco fica em `src/database/app.db`.

## Principais Mudanças da Migração

1. **Backend:** Migrado de Java/Spring Boot para Python/Flask
2. **Banco de dados:** Migrado de MySQL para SQLite
3. **ORM:** Utiliza SQLAlchemy em vez de JPA/Hibernate
4. **Estrutura:** Organizado em blueprints Flask para melhor modularização
5. **CORS:** Habilitado para permitir requisições do frontend
6. **Autenticação:** Implementada com hash de senhas usando Werkzeug

## Tecnologias Utilizadas

- **Flask:** Framework web Python
- **SQLAlchemy:** ORM para Python
- **SQLite:** Banco de dados relacional
- **Flask-CORS:** Suporte a CORS
- **Werkzeug:** Utilitários para aplicações web Python

## Desenvolvimento

Para desenvolvimento, o servidor Flask roda em modo debug, permitindo recarregamento automático quando arquivos são modificados.

Para produção, recomenda-se usar um servidor WSGI como Gunicorn ou uWSGI.

