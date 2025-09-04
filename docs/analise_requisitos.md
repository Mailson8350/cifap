# Análise de Requisitos - Website Universidade

## 1. Visão Geral do Projeto

O projeto consiste no desenvolvimento de um website dinâmico e moderno para uma universidade, com duas áreas principais:

1. **Área Pública**: Destinada aos visitantes e potenciais candidatos
2. **Área Administrativa**: Destinada aos responsáveis da universidade para gestão de conteúdos

O objetivo principal é permitir a divulgação de informações institucionais, cursos e possibilitar candidaturas online, sem que o responsável precise modificar o código-fonte para publicar conteúdos.

## 2. Análise Detalhada das Funcionalidades

### 2.1. Área Pública (Visitantes)

#### Página Inicial
- Banners rotativos para destaques
- Seção de notícias recentes
- Chamadas para ação (CTA) para candidaturas e cursos
- Design responsivo e moderno

#### Página "Sobre a Universidade"
- História da instituição
- Missão e visão
- Valores institucionais
- Estrutura organizacional

#### Página de Cursos
- Lista dinâmica de cursos disponíveis
- Descrição detalhada de cada curso
- Plano curricular completo
- Informações sobre corpo docente
- Filtros por área de conhecimento/departamento

#### Página de Notícias e Eventos
- Listagem cronológica de notícias
- Calendário de eventos
- Filtros por categoria e data
- Detalhes completos de cada notícia/evento

#### Página de Candidatura
- Formulário online completo
- Upload de documentos (BI, foto, certificado)
- Validação de campos em tempo real
- Confirmação visual e por email

#### Página de Contacto
- Formulário de contacto
- Mapa interativo (Google Maps)
- Informações de contacto direto
- Horário de funcionamento

### 2.2. Área Administrativa (Responsável da Universidade)

#### Autenticação
- Tela de login segura
- Recuperação de senha
- Proteção contra tentativas de invasão

#### Dashboard
- Resumo visual de estatísticas
- Gráficos de candidaturas por curso
- Indicadores de desempenho do site
- Alertas para novas candidaturas

#### Gestão de Cursos
- CRUD completo (Criar, Ler, Atualizar, Deletar)
- Editor visual para descrição e plano curricular
- Upload de imagens relacionadas
- Ativação/desativação de cursos

#### Gestão de Notícias/Eventos
- Editor de texto enriquecido (WYSIWYG)
- Agendamento de publicações
- Categorização de conteúdos
- Upload e gestão de imagens

#### Gestão de Candidaturas
- Visualização detalhada de candidaturas
- Filtros por curso, data e status
- Download de documentos enviados
- Exportação de dados (Excel/PDF)
- Sistema de resposta ao candidato

#### Configurações do Site
- Personalização de banners
- Informações de contacto
- Textos institucionais
- Configurações de email

## 3. Requisitos Técnicos Detalhados

### 3.1. Frontend

#### Tecnologias Base
- HTML5, CSS3, JavaScript
- Tailwind CSS para estilização responsiva
- React.js para interface dinâmica
- Consumo de APIs REST

#### Bibliotecas e Frameworks
- React Router para navegação
- Axios para requisições HTTP
- Formik e Yup para validação de formulários
- React Query para gestão de estado e cache
- Chart.js ou ApexCharts para visualizações gráficas
- CKEditor ou TinyMCE para edição de conteúdo rico

### 3.2. Backend

#### Framework Principal
- Java com Spring Boot
  - Spring Web para APIs REST
  - Spring Security para autenticação e autorização
  - Spring Data JPA com Hibernate para ORM
  - Spring Mail para envio de emails

#### Banco de Dados
- MySQL para armazenamento relacional
- Modelagem adequada para cursos, candidaturas, notícias e usuários

#### Segurança
- JWT para autenticação stateless
- BCrypt para encriptação de senhas
- Validação de dados no servidor
- Proteção contra CSRF, XSS e SQL Injection
- Controle de acesso baseado em roles

#### Armazenamento de Arquivos
- Amazon S3 ou armazenamento local configurável
- Gestão de uploads com validação de tipo e tamanho
- Geração de URLs seguras para acesso aos arquivos

## 4. Fluxos de Utilização

### 4.1. Fluxo de Candidatura
1. Visitante acessa a página de candidatura
2. Preenche formulário com dados pessoais
3. Seleciona curso pretendido
4. Faz upload dos documentos necessários
5. Submete candidatura
6. Recebe confirmação visual e email com código de candidatura
7. Administrador recebe notificação de nova candidatura

### 4.2. Fluxo de Gestão de Conteúdo
1. Administrador faz login na área restrita
2. Acessa seção de gestão (cursos, notícias, etc.)
3. Cria ou edita conteúdo usando editor visual
4. Faz upload de imagens relacionadas
5. Salva alterações
6. Conteúdo é imediatamente publicado no site

### 4.3. Fluxo de Análise de Candidaturas
1. Administrador acessa dashboard
2. Visualiza resumo de candidaturas recentes
3. Acessa lista detalhada de candidaturas
4. Filtra por curso ou status
5. Visualiza documentos enviados
6. Atualiza status da candidatura
7. Envia resposta ao candidato se necessário
8. Exporta relatórios para análise offline

## 5. Requisitos Não-Funcionais

### 5.1. Desempenho
- Tempo de carregamento das páginas < 3 segundos
- Otimização de imagens e recursos
- Implementação de cache onde apropriado

### 5.2. Segurança
- HTTPS obrigatório em todas as páginas
- Proteção de dados sensíveis
- Validação de entradas em frontend e backend
- Prevenção contra ataques comuns (CSRF, XSS, SQL Injection)

### 5.3. Usabilidade
- Interface intuitiva e responsiva
- Compatibilidade com dispositivos móveis
- Acessibilidade (WCAG 2.1)
- Feedback visual para ações do usuário

### 5.4. Escalabilidade
- Arquitetura que permita crescimento do número de usuários
- Separação clara entre frontend e backend
- Possibilidade de expansão de funcionalidades

### 5.5. Manutenibilidade
- Código bem documentado
- Estrutura modular
- Testes automatizados
- Logs para monitoramento e depuração

## 6. Considerações para Implantação

- Servidor com suporte a Java (Tomcat ou Spring Boot embutido)
- Banco de dados MySQL configurado
- Certificado SSL válido
- Domínio registrado
- Configuração de backups automáticos
- Monitoramento de disponibilidade e desempenho
