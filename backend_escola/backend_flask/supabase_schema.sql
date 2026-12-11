--
-- PostgreSQL database dump
--

-- Dumped from database version 17.5
-- Dumped by pg_dump version 17.5

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

-- *not* creating schema, since initdb creates it


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS '';


--
-- Name: status_candidatura; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_candidatura AS ENUM (
    'pendente',
    'em_analise',
    'aprovada',
    'rejeitada'
);


--
-- Name: status_contato; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_contato AS ENUM (
    'novo',
    'lido',
    'respondido',
    'arquivado'
);


--
-- Name: status_curso; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_curso AS ENUM (
    'ativo',
    'inativo'
);


--
-- Name: status_evento; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_evento AS ENUM (
    'agendado',
    'em_andamento',
    'concluido',
    'cancelado'
);


--
-- Name: status_noticia; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_noticia AS ENUM (
    'rascunho',
    'publicado',
    'arquivado'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: alunos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.alunos (
    id integer NOT NULL,
    codigo character varying(50) NOT NULL,
    nome character varying(200) NOT NULL,
    data_nascimento date,
    turma character varying(50),
    ano_letivo_atual character varying(11),
    ativo boolean,
    data_criacao timestamp without time zone,
    encarregado_id integer
);


--
-- Name: alunos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.alunos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: alunos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.alunos_id_seq OWNED BY public.alunos.id;


--
-- Name: boletins; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.boletins (
    id integer NOT NULL,
    codigo_aluno character varying(50) NOT NULL,
    trimestre integer NOT NULL,
    ano_letivo character varying(11) NOT NULL,
    caminho_pdf character varying(500) NOT NULL,
    data_geracao timestamp without time zone,
    data_atualizacao timestamp without time zone,
    aluno_id integer,
    codigo_extraido character varying(50),
    trimestre_extraido character varying(20),
    ano_letivo_extraido character varying(11),
    nome_extraido character varying(200),
    turma_extraida character varying(50),
    dados_extraidos_automaticamente boolean,
    confianca_extracao double precision,
    data_extracao timestamp without time zone,
    erros_extracao text,
    metodo_extracao character varying(50)
);


--
-- Name: boletins_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.boletins_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: boletins_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.boletins_id_seq OWNED BY public.boletins.id;


--
-- Name: candidaturas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.candidaturas (
    id integer NOT NULL,
    nome_candidato character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    telefone character varying(20),
    curso_id integer,
    documento_cpf character varying(255) NOT NULL,
    codigo_candidatura character varying(10) NOT NULL,
    status public.status_candidatura,
    data_candidatura timestamp without time zone,
    observacoes text
);


--
-- Name: candidaturas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.candidaturas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: candidaturas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.candidaturas_id_seq OWNED BY public.candidaturas.id;


--
-- Name: contatos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contatos (
    id integer NOT NULL,
    nome character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    telefone character varying(30),
    assunto character varying(200),
    mensagem text NOT NULL,
    data_envio timestamp without time zone,
    status public.status_contato
);


--
-- Name: contatos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.contatos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: contatos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.contatos_id_seq OWNED BY public.contatos.id;


--
-- Name: curso_documentos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.curso_documentos (
    id integer NOT NULL,
    curso_id integer NOT NULL,
    titulo character varying(200),
    filename character varying(255) NOT NULL,
    original_name character varying(255) NOT NULL,
    mime_type character varying(120),
    tamanho integer,
    url character varying(255) NOT NULL,
    criado_em timestamp without time zone
);


--
-- Name: curso_documentos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.curso_documentos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: curso_documentos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.curso_documentos_id_seq OWNED BY public.curso_documentos.id;


--
-- Name: cursos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cursos (
    id integer NOT NULL,
    nome character varying(200) NOT NULL,
    descricao text NOT NULL,
    area character varying(100),
    duracao character varying(50),
    coordenador_id integer,
    status public.status_curso,
    data_criacao timestamp without time zone
);


--
-- Name: cursos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cursos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cursos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cursos_id_seq OWNED BY public.cursos.id;


--
-- Name: documentos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.documentos (
    id integer NOT NULL,
    titulo character varying(200) NOT NULL,
    tipo character varying(50) NOT NULL,
    url character varying(255) NOT NULL,
    candidatura_id integer,
    data_upload timestamp without time zone
);


--
-- Name: documentos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.documentos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: documentos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.documentos_id_seq OWNED BY public.documentos.id;


--
-- Name: email_responses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.email_responses (
    id integer NOT NULL,
    contact_id integer NOT NULL,
    subject character varying(255) NOT NULL,
    message text NOT NULL,
    sent_at timestamp without time zone,
    sent_successfully boolean,
    error_message text
);


--
-- Name: email_responses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.email_responses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: email_responses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.email_responses_id_seq OWNED BY public.email_responses.id;


--
-- Name: email_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.email_settings (
    id integer NOT NULL,
    smtp_server character varying(255) NOT NULL,
    smtp_port integer NOT NULL,
    sender_email character varying(255),
    sender_password character varying(255),
    sender_name character varying(255)
);


--
-- Name: email_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.email_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: email_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.email_settings_id_seq OWNED BY public.email_settings.id;


--
-- Name: encarregados; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.encarregados (
    id integer NOT NULL,
    nome character varying(200) NOT NULL,
    email character varying(200) NOT NULL,
    telefone character varying(20),
    senha character varying(255) NOT NULL,
    ativo boolean,
    data_criacao timestamp without time zone
);


--
-- Name: encarregados_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.encarregados_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: encarregados_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.encarregados_id_seq OWNED BY public.encarregados.id;


--
-- Name: eventos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.eventos (
    id integer NOT NULL,
    titulo character varying(200) NOT NULL,
    descricao text NOT NULL,
    data_inicio timestamp without time zone NOT NULL,
    data_fim timestamp without time zone,
    local character varying(200),
    imagem_url character varying(255),
    data_criacao timestamp without time zone,
    organizador_id integer,
    status public.status_evento
);


--
-- Name: eventos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.eventos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: eventos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.eventos_id_seq OWNED BY public.eventos.id;


--
-- Name: galeria; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.galeria (
    id integer NOT NULL,
    titulo character varying(100) NOT NULL,
    descricao text,
    imagem_url character varying(500) NOT NULL,
    categoria character varying(50),
    publicado boolean,
    data_criacao timestamp without time zone
);


--
-- Name: galeria_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.galeria_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: galeria_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.galeria_id_seq OWNED BY public.galeria.id;


--
-- Name: institution_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.institution_settings (
    id integer NOT NULL,
    institution_id integer NOT NULL,
    enable_courses boolean NOT NULL,
    enable_events boolean NOT NULL,
    enable_news boolean NOT NULL,
    enable_gallery boolean NOT NULL,
    enable_testimonials boolean NOT NULL,
    enable_applications boolean NOT NULL,
    enable_contacts boolean NOT NULL,
    updated_at timestamp without time zone
);


--
-- Name: institution_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.institution_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: institution_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.institution_settings_id_seq OWNED BY public.institution_settings.id;


--
-- Name: institutional_info; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.institutional_info (
    id integer NOT NULL,
    institution_name character varying(255) NOT NULL,
    institution_acronym character varying(50) NOT NULL,
    institution_subtitle character varying(255) NOT NULL,
    description text,
    history text,
    mission text,
    vision text,
    "values" text,
    contact_email character varying(255) NOT NULL,
    contact_phone character varying(50) NOT NULL,
    contact_address text NOT NULL,
    contact_city character varying(100) NOT NULL,
    contact_country character varying(100) NOT NULL,
    contact_working_hours character varying(100) NOT NULL,
    admissions_email character varying(255),
    admin_email character varying(255),
    facebook_url character varying(255),
    instagram_url character varying(255),
    twitter_url character varying(255),
    linkedin_url character varying(255),
    total_students character varying(50),
    total_teachers character varying(50),
    total_courses character varying(50),
    approval_rate character varying(50),
    site_title character varying(255),
    site_description text,
    site_keywords text,
    support_contacts text,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: institutional_info_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.institutional_info_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: institutional_info_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.institutional_info_id_seq OWNED BY public.institutional_info.id;


--
-- Name: institutions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.institutions (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    acronym character varying(50),
    contact_email character varying(255),
    domain character varying(255),
    active boolean NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: institutions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.institutions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: institutions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.institutions_id_seq OWNED BY public.institutions.id;


--
-- Name: noticias; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.noticias (
    id integer NOT NULL,
    titulo character varying(200) NOT NULL,
    conteudo text NOT NULL,
    imagem_url character varying(255),
    data_publicacao timestamp without time zone,
    data_atualizacao timestamp without time zone,
    autor_id integer,
    status public.status_noticia
);


--
-- Name: noticias_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.noticias_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: noticias_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.noticias_id_seq OWNED BY public.noticias.id;


--
-- Name: system_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.system_settings (
    id integer NOT NULL,
    enable_courses boolean NOT NULL,
    enable_events boolean NOT NULL,
    enable_news boolean NOT NULL,
    enable_gallery boolean NOT NULL,
    enable_testimonials boolean NOT NULL,
    enable_applications boolean NOT NULL,
    enable_contacts boolean NOT NULL,
    updated_at timestamp without time zone
);


--
-- Name: system_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.system_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: system_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.system_settings_id_seq OWNED BY public.system_settings.id;


--
-- Name: testemunhos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.testemunhos (
    id integer NOT NULL,
    nome character varying(100) NOT NULL,
    cargo character varying(100) NOT NULL,
    conteudo text NOT NULL,
    imagem_url character varying(500),
    avaliacao integer,
    publicado boolean,
    data_criacao timestamp without time zone
);


--
-- Name: testemunhos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.testemunhos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: testemunhos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.testemunhos_id_seq OWNED BY public.testemunhos.id;


--
-- Name: themes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.themes (
    id integer NOT NULL,
    primary_color character varying(20) NOT NULL,
    secondary_color character varying(20) NOT NULL,
    logo_url character varying(512),
    accent_color character varying(20),
    surface_color character varying(20),
    text_primary_color character varying(20),
    text_secondary_color character varying(20),
    updated_at timestamp without time zone
);


--
-- Name: themes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.themes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: themes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.themes_id_seq OWNED BY public.themes.id;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    nome character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    senha character varying(255) NOT NULL,
    cargo character varying(50),
    data_criacao timestamp without time zone,
    ultimo_acesso timestamp without time zone,
    ativo boolean,
    institution_id integer
);


--
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- Name: alunos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alunos ALTER COLUMN id SET DEFAULT nextval('public.alunos_id_seq'::regclass);


--
-- Name: boletins id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.boletins ALTER COLUMN id SET DEFAULT nextval('public.boletins_id_seq'::regclass);


--
-- Name: candidaturas id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.candidaturas ALTER COLUMN id SET DEFAULT nextval('public.candidaturas_id_seq'::regclass);


--
-- Name: contatos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contatos ALTER COLUMN id SET DEFAULT nextval('public.contatos_id_seq'::regclass);


--
-- Name: curso_documentos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.curso_documentos ALTER COLUMN id SET DEFAULT nextval('public.curso_documentos_id_seq'::regclass);


--
-- Name: cursos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cursos ALTER COLUMN id SET DEFAULT nextval('public.cursos_id_seq'::regclass);


--
-- Name: documentos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documentos ALTER COLUMN id SET DEFAULT nextval('public.documentos_id_seq'::regclass);


--
-- Name: email_responses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_responses ALTER COLUMN id SET DEFAULT nextval('public.email_responses_id_seq'::regclass);


--
-- Name: email_settings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_settings ALTER COLUMN id SET DEFAULT nextval('public.email_settings_id_seq'::regclass);


--
-- Name: encarregados id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.encarregados ALTER COLUMN id SET DEFAULT nextval('public.encarregados_id_seq'::regclass);


--
-- Name: eventos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos ALTER COLUMN id SET DEFAULT nextval('public.eventos_id_seq'::regclass);


--
-- Name: galeria id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.galeria ALTER COLUMN id SET DEFAULT nextval('public.galeria_id_seq'::regclass);


--
-- Name: institution_settings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.institution_settings ALTER COLUMN id SET DEFAULT nextval('public.institution_settings_id_seq'::regclass);


--
-- Name: institutional_info id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.institutional_info ALTER COLUMN id SET DEFAULT nextval('public.institutional_info_id_seq'::regclass);


--
-- Name: institutions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.institutions ALTER COLUMN id SET DEFAULT nextval('public.institutions_id_seq'::regclass);


--
-- Name: noticias id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.noticias ALTER COLUMN id SET DEFAULT nextval('public.noticias_id_seq'::regclass);


--
-- Name: system_settings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_settings ALTER COLUMN id SET DEFAULT nextval('public.system_settings_id_seq'::regclass);


--
-- Name: testemunhos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.testemunhos ALTER COLUMN id SET DEFAULT nextval('public.testemunhos_id_seq'::regclass);


--
-- Name: themes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.themes ALTER COLUMN id SET DEFAULT nextval('public.themes_id_seq'::regclass);


--
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- Name: alunos alunos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alunos
    ADD CONSTRAINT alunos_pkey PRIMARY KEY (id);


--
-- Name: boletins boletins_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.boletins
    ADD CONSTRAINT boletins_pkey PRIMARY KEY (id);


--
-- Name: candidaturas candidaturas_codigo_candidatura_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.candidaturas
    ADD CONSTRAINT candidaturas_codigo_candidatura_key UNIQUE (codigo_candidatura);


--
-- Name: candidaturas candidaturas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.candidaturas
    ADD CONSTRAINT candidaturas_pkey PRIMARY KEY (id);


--
-- Name: contatos contatos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contatos
    ADD CONSTRAINT contatos_pkey PRIMARY KEY (id);


--
-- Name: curso_documentos curso_documentos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.curso_documentos
    ADD CONSTRAINT curso_documentos_pkey PRIMARY KEY (id);


--
-- Name: cursos cursos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cursos
    ADD CONSTRAINT cursos_pkey PRIMARY KEY (id);


--
-- Name: documentos documentos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documentos
    ADD CONSTRAINT documentos_pkey PRIMARY KEY (id);


--
-- Name: email_responses email_responses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_responses
    ADD CONSTRAINT email_responses_pkey PRIMARY KEY (id);


--
-- Name: email_settings email_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_settings
    ADD CONSTRAINT email_settings_pkey PRIMARY KEY (id);


--
-- Name: encarregados encarregados_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.encarregados
    ADD CONSTRAINT encarregados_email_key UNIQUE (email);


--
-- Name: encarregados encarregados_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.encarregados
    ADD CONSTRAINT encarregados_pkey PRIMARY KEY (id);


--
-- Name: eventos eventos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos
    ADD CONSTRAINT eventos_pkey PRIMARY KEY (id);


--
-- Name: galeria galeria_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.galeria
    ADD CONSTRAINT galeria_pkey PRIMARY KEY (id);


--
-- Name: institution_settings institution_settings_institution_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.institution_settings
    ADD CONSTRAINT institution_settings_institution_id_key UNIQUE (institution_id);


--
-- Name: institution_settings institution_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.institution_settings
    ADD CONSTRAINT institution_settings_pkey PRIMARY KEY (id);


--
-- Name: institutional_info institutional_info_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.institutional_info
    ADD CONSTRAINT institutional_info_pkey PRIMARY KEY (id);


--
-- Name: institutions institutions_domain_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.institutions
    ADD CONSTRAINT institutions_domain_key UNIQUE (domain);


--
-- Name: institutions institutions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.institutions
    ADD CONSTRAINT institutions_pkey PRIMARY KEY (id);


--
-- Name: noticias noticias_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.noticias
    ADD CONSTRAINT noticias_pkey PRIMARY KEY (id);


--
-- Name: system_settings system_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_pkey PRIMARY KEY (id);


--
-- Name: testemunhos testemunhos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.testemunhos
    ADD CONSTRAINT testemunhos_pkey PRIMARY KEY (id);


--
-- Name: themes themes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.themes
    ADD CONSTRAINT themes_pkey PRIMARY KEY (id);


--
-- Name: usuarios usuarios_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_email_key UNIQUE (email);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- Name: idx_boletim_busca_extraido; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_boletim_busca_extraido ON public.boletins USING btree (codigo_extraido, trimestre_extraido, ano_letivo_extraido);


--
-- Name: idx_boletim_lookup; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_boletim_lookup ON public.boletins USING btree (codigo_aluno, trimestre, ano_letivo);


--
-- Name: ix_alunos_codigo; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ix_alunos_codigo ON public.alunos USING btree (codigo);


--
-- Name: ix_boletins_ano_letivo; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_boletins_ano_letivo ON public.boletins USING btree (ano_letivo);


--
-- Name: ix_boletins_ano_letivo_extraido; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_boletins_ano_letivo_extraido ON public.boletins USING btree (ano_letivo_extraido);


--
-- Name: ix_boletins_codigo_aluno; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_boletins_codigo_aluno ON public.boletins USING btree (codigo_aluno);


--
-- Name: ix_boletins_codigo_extraido; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_boletins_codigo_extraido ON public.boletins USING btree (codigo_extraido);


--
-- Name: ix_boletins_trimestre_extraido; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_boletins_trimestre_extraido ON public.boletins USING btree (trimestre_extraido);


--
-- Name: ix_email_responses_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_email_responses_id ON public.email_responses USING btree (id);


--
-- Name: alunos alunos_encarregado_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alunos
    ADD CONSTRAINT alunos_encarregado_id_fkey FOREIGN KEY (encarregado_id) REFERENCES public.encarregados(id);


--
-- Name: boletins boletins_aluno_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.boletins
    ADD CONSTRAINT boletins_aluno_id_fkey FOREIGN KEY (aluno_id) REFERENCES public.alunos(id);


--
-- Name: candidaturas candidaturas_curso_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.candidaturas
    ADD CONSTRAINT candidaturas_curso_id_fkey FOREIGN KEY (curso_id) REFERENCES public.cursos(id);


--
-- Name: curso_documentos curso_documentos_curso_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.curso_documentos
    ADD CONSTRAINT curso_documentos_curso_id_fkey FOREIGN KEY (curso_id) REFERENCES public.cursos(id) ON DELETE CASCADE;


--
-- Name: cursos cursos_coordenador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cursos
    ADD CONSTRAINT cursos_coordenador_id_fkey FOREIGN KEY (coordenador_id) REFERENCES public.usuarios(id);


--
-- Name: documentos documentos_candidatura_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.documentos
    ADD CONSTRAINT documentos_candidatura_id_fkey FOREIGN KEY (candidatura_id) REFERENCES public.candidaturas(id);


--
-- Name: email_responses email_responses_contact_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_responses
    ADD CONSTRAINT email_responses_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES public.contatos(id);


--
-- Name: eventos eventos_organizador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.eventos
    ADD CONSTRAINT eventos_organizador_id_fkey FOREIGN KEY (organizador_id) REFERENCES public.usuarios(id);


--
-- Name: institution_settings institution_settings_institution_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.institution_settings
    ADD CONSTRAINT institution_settings_institution_id_fkey FOREIGN KEY (institution_id) REFERENCES public.institutions(id);


--
-- Name: noticias noticias_autor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.noticias
    ADD CONSTRAINT noticias_autor_id_fkey FOREIGN KEY (autor_id) REFERENCES public.usuarios(id);


--
-- Name: usuarios usuarios_institution_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_institution_id_fkey FOREIGN KEY (institution_id) REFERENCES public.institutions(id);


--
-- PostgreSQL database dump complete
--

