export const mockApplications = [
  {
    id: 1,
    applicationCode: 'APP-001',
    fullName: 'João Silva',
    email: 'joao.silva@email.com',
    phone: '(11) 98765-4321',
    courseId: 1,
    courseName: 'Engenharia Informática',
    status: 'PENDING',
    createdAt: '2024-03-15T10:30:00',
    documents: [
      {
        id: 1,
        type: 'Documento de Identidade',
        url: '/documents/joao-silva-id.pdf'
      },
      {
        id: 2,
        type: 'Certificado de Conclusão',
        url: '/documents/joao-silva-cert.pdf'
      }
    ]
  },
  {
    id: 2,
    applicationCode: 'APP-002',
    fullName: 'Maria Santos',
    email: 'maria.santos@email.com',
    phone: '(21) 91234-5678',
    courseId: 2,
    courseName: 'Administração',
    status: 'APPROVED',
    createdAt: '2024-03-14T15:45:00',
    documents: [
      {
        id: 3,
        type: 'Documento de Identidade',
        url: '/documents/maria-santos-id.pdf'
      }
    ]
  },
  {
    id: 3,
    applicationCode: 'APP-003',
    fullName: 'Pedro Oliveira',
    email: 'pedro.oliveira@email.com',
    phone: '(31) 99876-5432',
    courseId: 1,
    courseName: 'Engenharia Informática',
    status: 'REJECTED',
    createdAt: '2024-03-13T09:15:00',
    documents: [
      {
        id: 4,
        type: 'Documento de Identidade',
        url: '/documents/pedro-oliveira-id.pdf'
      },
      {
        id: 5,
        type: 'Histórico Escolar',
        url: '/documents/pedro-oliveira-hist.pdf'
      }
    ]
  },
  {
    id: 4,
    applicationCode: 'APP-004',
    fullName: 'Ana Costa',
    email: 'ana.costa@email.com',
    phone: '(41) 98765-1234',
    courseId: 3,
    courseName: 'Gestão de Empresas',
    status: 'PENDING',
    createdAt: '2024-03-12T14:20:00',
    documents: [
      {
        id: 6,
        type: 'Documento de Identidade',
        url: '/documents/ana-costa-id.pdf'
      }
    ]
  },
  {
    id: 5,
    applicationCode: 'APP-005',
    fullName: 'Carlos Ferreira',
    email: 'carlos.ferreira@email.com',
    phone: '(51) 91234-8765',
    courseId: 4,
    courseName: 'Educadores de Infância',
    status: 'APPROVED',
    createdAt: '2024-03-11T11:30:00',
    documents: [
      {
        id: 7,
        type: 'Documento de Identidade',
        url: '/documents/carlos-ferreira-id.pdf'
      },
      {
        id: 8,
        type: 'Certificado de Conclusão',
        url: '/documents/carlos-ferreira-cert.pdf'
      }
    ]
  },
  {
    id: 6,
    applicationCode: 'APP-006',
    fullName: 'Sofia Martins',
    email: 'sofia.martins@email.com',
    phone: '(61) 99876-1234',
    courseId: 5,
    courseName: 'Economia',
    status: 'PENDING',
    createdAt: '2024-03-10T16:45:00',
    documents: [
      {
        id: 9,
        type: 'Documento de Identidade',
        url: '/documents/sofia-martins-id.pdf'
      }
    ]
  },
  {
    id: 7,
    applicationCode: 'APP-007',
    fullName: 'Lucas Rodrigues',
    email: 'lucas.rodrigues@email.com',
    phone: '(71) 98765-9876',
    courseId: 1,
    courseName: 'Engenharia Informática',
    status: 'APPROVED',
    createdAt: '2024-03-09T13:15:00',
    documents: [
      {
        id: 10,
        type: 'Documento de Identidade',
        url: '/documents/lucas-rodrigues-id.pdf'
      },
      {
        id: 11,
        type: 'Histórico Escolar',
        url: '/documents/lucas-rodrigues-hist.pdf'
      }
    ]
  },
  {
    id: 8,
    applicationCode: 'APP-008',
    fullName: 'Beatriz Almeida',
    email: 'beatriz.almeida@email.com',
    phone: '(81) 91234-4321',
    courseId: 2,
    courseName: 'Administração',
    status: 'PENDING',
    createdAt: '2024-03-08T10:00:00',
    documents: [
      {
        id: 12,
        type: 'Documento de Identidade',
        url: '/documents/beatriz-almeida-id.pdf'
      }
    ]
  },
  {
    id: 9,
    applicationCode: 'APP-009',
    fullName: 'Rafael Sousa',
    email: 'rafael.sousa@email.com',
    phone: '(91) 99876-5678',
    courseId: 3,
    courseName: 'Gestão de Empresas',
    status: 'REJECTED',
    createdAt: '2024-03-07T15:30:00',
    documents: [
      {
        id: 13,
        type: 'Documento de Identidade',
        url: '/documents/rafael-sousa-id.pdf'
      },
      {
        id: 14,
        type: 'Certificado de Conclusão',
        url: '/documents/rafael-sousa-cert.pdf'
      }
    ]
  },
  {
    id: 10,
    applicationCode: 'APP-010',
    fullName: 'Isabel Pereira',
    email: 'isabel.pereira@email.com',
    phone: '(01) 98765-6789',
    courseId: 4,
    courseName: 'Educadores de Infância',
    status: 'APPROVED',
    createdAt: '2024-03-06T09:45:00',
    documents: [
      {
        id: 15,
        type: 'Documento de Identidade',
        url: '/documents/isabel-pereira-id.pdf'
      }
    ]
  }
];

export const mockCourses = [
  {
    id: 1,
    name: 'Engenharia Informática',
    code: 'EI',
    description: 'Curso de Engenharia Informática com foco em desenvolvimento de software, redes e sistemas de informação.',
    department: 'Engenharia',
    duration: '3 anos',
    degree: 'Licenciatura',
    active: true,
    imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80'
  },
  {
    id: 2,
    name: 'Administração',
    code: 'ADM',
    description: 'Curso de Administração preparando profissionais para gestão de empresas e organizações.',
    department: 'Gestão',
    duration: '3 anos',
    degree: 'Licenciatura',
    active: true,
    imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80'
  },
  {
    id: 3,
    name: 'Gestão de Empresas',
    code: 'GE',
    description: 'Curso de Gestão de Empresas com ênfase em estratégia, marketing e finanças.',
    department: 'Gestão',
    duration: '3 anos',
    degree: 'Licenciatura',
    active: true,
    imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80'
  },
  {
    id: 4,
    name: 'Educadores de Infância',
    code: 'EI',
    description: 'Formação de profissionais para atuação na educação infantil e desenvolvimento de crianças.',
    department: 'Educação',
    duration: '3 anos',
    degree: 'Licenciatura',
    active: true,
    imageUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1522&q=80'
  },
  {
    id: 5,
    name: 'Economia',
    code: 'ECO',
    description: 'Curso de Economia abordando macroeconomia, microeconomia e análise de mercados.',
    department: 'Economia',
    duration: '3 anos',
    degree: 'Licenciatura',
    active: true,
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1415&q=80'
  }
];

export const mockEvents = [
  {
    id: 1,
    title: "Semana Acadêmica de Informática",
    description: "Evento anual com palestras, workshops e networking na área de tecnologia",
    startDate: "2024-04-15T09:00:00Z",
    endDate: "2024-04-19T18:00:00Z",
    location: "Auditório Principal",
    imageUrl: "/images/events/semana-academica.jpg",
    published: true,
    createdAt: "2024-03-01T10:00:00Z",
    updatedAt: "2024-03-01T10:00:00Z"
  },
  {
    id: 2,
    title: "Feira de Carreiras",
    description: "Oportunidade de networking com empresas parceiras e vagas de estágio",
    startDate: "2024-05-20T14:00:00Z",
    endDate: "2024-05-20T18:00:00Z",
    location: "Ginásio de Esportes",
    imageUrl: "/images/events/feira-carreiras.jpg",
    published: true,
    createdAt: "2024-03-05T14:30:00Z",
    updatedAt: "2024-03-05T14:30:00Z"
  },
  {
    id: 3,
    title: "Workshop de Programação Web",
    description: "Aprenda as tecnologias mais recentes em desenvolvimento web",
    startDate: "2024-04-10T13:00:00Z",
    endDate: "2024-04-10T17:00:00Z",
    location: "Laboratório de Informática 3",
    imageUrl: "/images/events/workshop-web.jpg",
    published: true,
    createdAt: "2024-03-10T09:15:00Z",
    updatedAt: "2024-03-10T09:15:00Z"
  },
  {
    id: 4,
    title: "Palestra: Inteligência Artificial",
    description: "Discussão sobre os impactos da IA na sociedade e no mercado de trabalho",
    startDate: "2024-05-05T19:00:00Z",
    endDate: "2024-05-05T21:00:00Z",
    location: "Auditório 2",
    imageUrl: "/images/events/palestra-ia.jpg",
    published: false,
    createdAt: "2024-03-15T11:45:00Z",
    updatedAt: "2024-03-15T11:45:00Z"
  },
  {
    id: 5,
    title: "Hackathon Universitário",
    description: "Competição de programação com prêmios para os melhores projetos",
    startDate: "2024-06-01T08:00:00Z",
    endDate: "2024-06-02T20:00:00Z",
    location: "Centro de Inovação",
    imageUrl: "/images/events/hackathon.jpg",
    published: true,
    createdAt: "2024-03-20T16:20:00Z",
    updatedAt: "2024-03-20T16:20:00Z"
  }
];

export const mockNews = [
  {
    id: 1,
    title: "Inauguração do Novo Laboratório de Informática",
    content: "A universidade inaugurou um novo laboratório de informática com equipamentos de última geração...",
    imageUrl: "/images/news/lab-inauguration.jpg",
    published: true,
    createdAt: "2024-03-15T10:00:00Z",
    updatedAt: "2024-03-15T10:00:00Z"
  },
  {
    id: 2,
    title: "Parceria com Empresa de Tecnologia",
    content: "Nova parceria estabelecida com empresa líder em tecnologia para estágios e projetos...",
    imageUrl: "/images/news/partnership.jpg",
    published: true,
    createdAt: "2024-03-10T14:30:00Z",
    updatedAt: "2024-03-10T14:30:00Z"
  },
  {
    id: 3,
    title: "Semana Acadêmica 2024",
    content: "Programação da Semana Acadêmica 2024 com palestras, workshops e networking...",
    imageUrl: "/images/news/academic-week.jpg",
    published: true,
    createdAt: "2024-03-05T09:15:00Z",
    updatedAt: "2024-03-05T09:15:00Z"
  },
  {
    id: 4,
    title: "Novos Cursos de Pós-Graduação",
    content: "Abertura de inscrições para novos cursos de pós-graduação em áreas emergentes...",
    imageUrl: "/images/news/postgrad.jpg",
    published: true,
    createdAt: "2024-03-01T11:45:00Z",
    updatedAt: "2024-03-01T11:45:00Z"
  },
  {
    id: 5,
    title: "Resultados do Vestibular",
    content: "Divulgação dos resultados do vestibular 2024.2 com recorde de inscritos...",
    imageUrl: "/images/news/vestibular.jpg",
    published: true,
    createdAt: "2024-02-28T16:20:00Z",
    updatedAt: "2024-02-28T16:20:00Z"
  }
]; 