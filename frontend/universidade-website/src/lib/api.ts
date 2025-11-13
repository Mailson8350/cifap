import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Interfaces para os tipos de dados
interface Course {
  id: number;
  name: string;
  code: string;
  description?: string;
  department?: string;
  duration?: number;
  createdAt?: string;
  active: boolean;
}

interface News {
  id: number;
  title: string;
  content: string;
  summary?: string;
  imageUrl?: string;
  publishDate?: string;
  published?: boolean;
  createdAt?: string;
  category?: string;
}

interface Event {
  id: number;
  title: string;
  description?: string;
  startDate: string;
  endDate?: string;
  location?: string;
  imageUrl?: string;
  published?: boolean;
  createdAt?: string;
}

interface Application {
  id: number;
  fullName: string;
  email: string;
  courseId: number;
  courseName: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  applicationCode: string;
  createdAt: string;
  comments?: string;
}

// Dados simulados para desenvolvimento
const mockData = {
  courses: [
    { 
      id: 1, 
      name: 'Engenharia Informática', 
      code: 'EI', 
      description: 'Curso de Engenharia Informática com foco em desenvolvimento de software, redes e sistemas de informação.', 
      department: 'Engenharia', 
      duration: 3,
      active: true
    },
    { 
      id: 2, 
      name: 'Administração', 
      code: 'ADM', 
      description: 'Curso de Administração preparando profissionais para gestão de empresas e organizações.', 
      department: 'Gestão', 
      duration: 3,
      active: true
    },
    { 
      id: 3, 
      name: 'Gestão de Empresas', 
      code: 'GE', 
      description: 'Curso de Gestão de Empresas com ênfase em estratégia, marketing e finanças.', 
      department: 'Gestão', 
      duration: 3,
      active: true
    },
    { 
      id: 4, 
      name: 'Educadores de Infância', 
      code: 'EI', 
      description: 'Formação de profissionais para atuação na educação infantil e desenvolvimento de crianças.', 
      department: 'Educação', 
      duration: 3,
      active: true
    },
    { 
      id: 5, 
      name: 'Economia', 
      code: 'ECO', 
      description: 'Curso de Economia abordando macroeconomia, microeconomia e análise de mercados.', 
      department: 'Economia', 
      duration: 3,
      active: true
    }
  ] as Course[],
  applications: [
    { 
      id: 1, 
      fullName: 'João Silva', 
      email: 'joao.silva@email.com',
      courseId: 1,
      courseName: 'Engenharia Informática', 
      status: 'PENDING', 
      applicationCode: 'APP001',
      createdAt: new Date().toISOString(),
      comments: 'Candidatura em análise'
    },
    { 
      id: 2, 
      fullName: 'Maria Santos', 
      email: 'maria.santos@email.com',
      courseId: 2,
      courseName: 'Administração', 
      status: 'APPROVED', 
      applicationCode: 'APP002',
      createdAt: new Date().toISOString(),
      comments: 'Candidatura aprovada'
    }
  ] as Application[],
  news: [
    { 
      id: 1, 
      title: 'Início das Candidaturas 2024/2025', 
      content: `
        <h2>Período de Candidaturas Aberto</h2>
        <p>Estão abertas as candidaturas para o ano letivo 2024/2025. Não perca esta oportunidade de fazer parte da nossa universidade!</p>
        <h3>Cursos Disponíveis:</h3>
        <ul>
          <li>Engenharia Informática</li>
          <li>Administração</li>
          <li>Gestão de Empresas</li>
          <li>Educadores de Infância</li>
          <li>Economia</li>
        </ul>
        <p>Para mais informações, acesse nossa página de candidaturas ou entre em contato com nossa equipe de atendimento.</p>
      `,
      summary: 'Inscrições abertas para o próximo ano letivo. Conheça os cursos disponíveis e não perca esta oportunidade!',
      imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      publishDate: new Date('2024-01-15').toISOString(),
      published: true,
      createdAt: new Date('2024-01-15').toISOString()
    },
    { 
      id: 2, 
      title: 'Nova Bolsa de Estudos para Candidatos', 
      content: `
        <h2>Programa de Bolsas 2024</h2>
        <p>A universidade está oferecendo bolsas de estudo para candidatos com excelente desempenho acadêmico.</p>
        <h3>Benefícios:</h3>
        <ul>
          <li>Até 100% de desconto na mensalidade</li>
          <li>Suporte acadêmico personalizado</li>
          <li>Participação em projetos de pesquisa</li>
        </ul>
        <p>As bolsas serão concedidas com base no histórico escolar e desempenho no processo seletivo.</p>
      `,
      summary: 'Programa de bolsas de estudo para candidatos com excelente desempenho acadêmico.',
      imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      publishDate: new Date('2024-01-20').toISOString(),
      published: true,
      createdAt: new Date('2024-01-20').toISOString()
    },
    { 
      id: 3, 
      title: 'Prazo Final para Candidaturas', 
      content: `
        <h2>Últimos Dias para Inscrição</h2>
        <p>O prazo para candidaturas está chegando ao fim. Garanta sua vaga para o próximo ano letivo!</p>
        <h3>Datas Importantes:</h3>
        <ul>
          <li>Último dia para inscrição: 31 de Março</li>
          <li>Divulgação dos resultados: 15 de Abril</li>
          <li>Matrícula dos aprovados: 20 a 30 de Abril</li>
        </ul>
        <p>Não deixe para a última hora! Faça sua candidatura agora mesmo.</p>
      `,
      summary: 'Últimos dias para realizar sua candidatura. Não perca o prazo!',
      imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      publishDate: new Date('2024-03-15').toISOString(),
      published: true,
      createdAt: new Date('2024-03-15').toISOString()
    }
  ] as News[],
  events: [
    { 
      id: 1, 
      title: 'Semana Acadêmica 2024', 
      startDate: new Date('2024-03-15T09:00:00').toISOString(),
      endDate: new Date('2024-03-19T18:00:00').toISOString(),
      description: 'A maior semana acadêmica do ano com palestras, workshops e networking.',
      location: 'Auditório Principal',
      imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      published: true,
      createdAt: new Date().toISOString()
    },
    { 
      id: 2, 
      title: 'Feira de Cursos 2024', 
      startDate: new Date('2024-04-01T10:00:00').toISOString(),
      endDate: new Date('2024-04-03T16:00:00').toISOString(),
      description: 'Conheça todos os cursos oferecidos pela universidade e converse com coordenadores e alunos.',
      location: 'Campus Central',
      imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      published: true,
      createdAt: new Date().toISOString()
    },
    { 
      id: 3, 
      title: 'Workshop de Programação', 
      startDate: new Date('2024-02-20T14:00:00').toISOString(),
      endDate: new Date('2024-02-20T18:00:00').toISOString(),
      description: 'Workshop prático de programação para iniciantes.',
      location: 'Laboratório de Informática',
      imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      published: true,
      createdAt: new Date().toISOString()
    }
  ] as Event[],
  siteConfig: {
    siteName: 'Universidade',
    description: 'Uma universidade de excelência',
    contactEmail: 'contato@universidade.edu',
    phone: '(11) 1234-5678',
    address: 'Rua da Universidade, 123',
    socialMedia: {
      facebook: 'https://facebook.com/universidade',
      twitter: 'https://twitter.com/universidade',
      instagram: 'https://instagram.com/universidade',
      linkedin: 'https://linkedin.com/company/universidade'
    }
  } as SiteConfig
};

interface LoginResponse {
  token: string;
  refreshToken: string;
  username: string;
  role: string;
}

interface SiteConfig {
  siteName: string;
  description: string;
  contactEmail: string;
  phone: string;
  address: string;
  socialMedia: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
}

// Configuração do axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token de autenticação
api.interceptors.request.use(
  (config) => {
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Serviços para cursos
export const courseService = {
  getAllCourses: async () => {
    // const response = await api.get('/courses');
    // return response.data;
    return mockData.courses;
  },
  getCourseById: async (id: string | number) => {
    // const response = await api.get(`/courses/${id}`);
    // return response.data;
    return mockData.courses.find(course => course.id === Number(id));
  },
  getCoursesByDepartment: async (department: string) => {
    // const response = await api.get(`/courses/department/${department}`);
    // return response.data;
    return mockData.courses.filter(course => course.department === department);
  },
  searchCourses: async (query: string) => {
    // const response = await api.get(`/courses/search?query=${query}`);
    // return response.data;
    return mockData.courses.filter(course => 
      course.name.toLowerCase().includes(query.toLowerCase()) ||
      course.code.toLowerCase().includes(query.toLowerCase())
    );
  },
  getFeaturedCourses: async () => {
    return mockData.courses.slice(0, 3);
  },
  createCourse: async (courseData: Omit<Course, 'id'>) => {
    const newCourse: Course = {
      id: Math.floor(Math.random() * 1000),
      name: courseData.name,
      code: courseData.code,
      description: courseData.description,
      department: courseData.department,
      duration: courseData.duration,
      createdAt: new Date().toISOString(),
      active: true
    };
    mockData.courses.push(newCourse);
    return newCourse;
  },
  updateCourse: async (id: number, courseData: Partial<Course>) => {
    const index = mockData.courses.findIndex(course => course.id === id);
    if (index !== -1) {
      mockData.courses[index] = { ...mockData.courses[index], ...courseData };
      return mockData.courses[index];
    }
    throw new Error('Curso não encontrado');
  },
  deleteCourse: async (id: number) => {
    const index = mockData.courses.findIndex(course => course.id === id);
    if (index !== -1) {
      mockData.courses.splice(index, 1);
      return true;
    }
    throw new Error('Curso não encontrado');
  }
};

// Serviços para candidaturas
export const applicationService = {
  getAllApplications: async () => {
    return mockData.applications;
  },
  getApplicationById: async (id: number) => {
    const application = mockData.applications.find(app => app.id === id);
    if (!application) {
      throw new Error('Candidatura não encontrada');
    }
    return application;
  },
  submitApplication: async (applicationData: Omit<Application, 'id' | 'status' | 'createdAt' | 'applicationCode'>) => {
    const newApplication: Application = {
      id: Math.floor(Math.random() * 1000),
      ...applicationData,
      status: 'PENDING',
      applicationCode: `APP${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      createdAt: new Date().toISOString()
    };
    mockData.applications.push(newApplication);
    return newApplication;
  },
  updateApplicationStatus: async (id: number, status: 'PENDING' | 'APPROVED' | 'REJECTED', comments?: string) => {
    const index = mockData.applications.findIndex(app => app.id === id);
    if (index === -1) {
      throw new Error('Candidatura não encontrada');
    }
    mockData.applications[index] = {
      ...mockData.applications[index],
      status,
      comments: comments || mockData.applications[index].comments
    };
    return mockData.applications[index];
  },
  checkApplicationStatus: async (code: string) => {
    const application = mockData.applications.find(app => app.applicationCode === code);
    if (!application) {
      throw new Error('Candidatura não encontrada');
    }
    return application;
  }
};

// Serviços para notícias
export const newsService = {
  getAllNews: async () => {
    return mockData.news;
  },
  getNewsById: async (id: string | number) => {
    return mockData.news.find(news => news.id === Number(id));
  },
  getNewsByCategory: async (category: string) => {
    return mockData.news.filter(news => news.category === category);
  },
  createNews: async (newsData: Omit<News, 'id'>) => {
    const newNews: News = {
      id: Math.floor(Math.random() * 1000),
      ...newsData,
      createdAt: new Date().toISOString(),
      published: newsData.published || false
    };
    mockData.news.push(newNews);
    return newNews;
  },
  updateNews: async (id: number, newsData: Partial<News>) => {
    const index = mockData.news.findIndex(news => news.id === id);
    if (index !== -1) {
      mockData.news[index] = { ...mockData.news[index], ...newsData };
      return mockData.news[index];
    }
    throw new Error('Notícia não encontrada');
  },
  deleteNews: async (id: number) => {
    const index = mockData.news.findIndex(news => news.id === id);
    if (index !== -1) {
      mockData.news.splice(index, 1);
      return true;
    }
    throw new Error('Notícia não encontrada');
  },
  publishNews: async (id: number) => {
    const index = mockData.news.findIndex(news => news.id === id);
    if (index !== -1) {
      mockData.news[index] = {
        ...mockData.news[index],
        published: true,
        publishDate: new Date().toISOString()
      };
      return mockData.news[index];
    }
    throw new Error('Notícia não encontrada');
  },
  unpublishNews: async (id: number) => {
    const index = mockData.news.findIndex(news => news.id === id);
    if (index !== -1) {
      mockData.news[index] = {
        ...mockData.news[index],
        published: false
      };
      return mockData.news[index];
    }
    throw new Error('Notícia não encontrada');
  }
};

// Serviços para eventos
export const eventService = {
  getAllEvents: async () => {
    // const response = await api.get('/events');
    // return response.data;
    return mockData.events;
  },
  getEventById: async (id: string | number) => {
    // const response = await api.get(`/events/${id}`);
    // return response.data;
    return mockData.events.find(event => event.id === Number(id));
  },
  createEvent: async (eventData: Omit<Event, 'id'>) => {
    const newEvent: Event = {
      id: Math.floor(Math.random() * 1000),
      ...eventData,
      createdAt: new Date().toISOString()
    };
    mockData.events.push(newEvent);
    return newEvent;
  },
  updateEvent: async (id: number, eventData: Partial<Event>) => {
    const index = mockData.events.findIndex(event => event.id === id);
    if (index !== -1) {
      mockData.events[index] = { ...mockData.events[index], ...eventData };
      return mockData.events[index];
    }
    throw new Error('Evento não encontrado');
  },
  deleteEvent: async (id: number) => {
    const index = mockData.events.findIndex(event => event.id === id);
    if (index !== -1) {
      mockData.events.splice(index, 1);
      return true;
    }
    throw new Error('Evento não encontrado');
  }
};

// Serviço de autenticação
export const authService = {
  login: async (username: string, password: string) => {
    try {
      const response = await api.post('/api/auth/login', {
        email: username,
        password: password
      });
      
    return response.data;
    } catch (error) {
      console.error('Erro na autenticação:', error);
      throw error;
    }
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// Serviços para contacto
export const contactService = {
  sendContactMessage: async (messageData: Record<string, any>) => {
    // Converter o formato dos dados para corresponder ao backend
    const backendData = {
      nome: messageData.name,
      email: messageData.email,
      telefone: messageData.phone,
      assunto: messageData.subject,
      mensagem: messageData.message
    };
    const response = await api.post('/api/contatos', backendData);
    return response.data;
  },
  getContactMessages: async () => {
    const response = await api.get('/api/contatos');
    // Converter o formato dos dados para corresponder ao frontend
    return response.data.map((contact: any) => ({
      id: contact.id,
      name: contact.nome,
      email: contact.email,
      phone: contact.telefone,
      subject: contact.assunto,
      message: contact.mensagem,
      created_at: contact.data_envio,
      status: contact.status
    }));
  },
  getContactMessage: async (id: number) => {
    const response = await api.get(`/api/contatos/${id}`);
    const contact = response.data;
    // Converter o formato dos dados para corresponder ao frontend
    return {
      id: contact.id,
      name: contact.nome,
      email: contact.email,
      subject: contact.assunto,
      message: contact.mensagem,
      created_at: contact.data_envio,
      status: contact.status
    };
  },
  deleteContactMessage: async (id: number) => {
    const response = await api.delete(`/api/contatos/${id}`);
    return response.data;
  },
};

// Serviços para informações do site
export const siteInfoService = {
  getSiteInfo: async () => {
    try {
      const response = await api.get('/site-info');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar informações do site:', error);
      // Retornar dados mockados em caso de erro
      return {
        name: 'Liceu Politécnico SOS',
        description: 'Instituição de ensino técnico de qualidade',
        history: 'Fundada com o objetivo de formar técnicos competentes...',
        mission: 'Formar jovens para o futuro através da educação técnica',
        vision: 'Ser referência na educação técnica',
        values: ['Excelência', 'Inovação', 'Ética', 'Responsabilidade Social']
      };
    }
  },
};

// Serviços para configurações do site
export const siteConfigService = {
  getConfig: async (): Promise<SiteConfig> => {
    try {
      // const response = await api.get('/site-info');
      // return response.data;
      return mockData.siteConfig;
    } catch (error) {
      console.error('Erro ao buscar configurações:', error);
      throw error;
    }
  },
  updateConfig: async (configData: Partial<SiteConfig>): Promise<SiteConfig> => {
    try {
      // const response = await api.put('/admin/site-config', configData);
      // return response.data;
      mockData.siteConfig = { ...mockData.siteConfig, ...configData };
      return mockData.siteConfig;
    } catch (error) {
      console.error('Erro ao atualizar configurações:', error);
      throw error;
    }
  },
};

export default api;
