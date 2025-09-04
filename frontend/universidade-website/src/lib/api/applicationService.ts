import { api } from './api';

export interface Application {
  id: number;
  nome_candidato: string;
  email: string;
  telefone?: string;
  curso_id: number;
  curso_nome?: string;
  documento_cpf: string;
  codigo_candidatura: string;
  status: 'pendente' | 'em_analise' | 'aprovada' | 'rejeitada';
  data_candidatura: string;
  observacoes?: string;
  documentos?: {
    id: number;
    tipo: string;
    url: string;
  }[];
}

export interface CreateApplicationData {
  nome_candidato: string;
  email: string;
  telefone?: string;
  curso_id: number;
  documento_cpf: string;
  observacoes?: string;
}

export interface UpdateApplicationData {
  nome_candidato?: string;
  email?: string;
  telefone?: string;
  status?: 'pendente' | 'em_analise' | 'aprovada' | 'rejeitada';
  observacoes?: string;
}

export interface ApplicationStats {
  total: number;
  pendentes: number;
  em_analise: number;
  aprovadas: number;
  rejeitadas: number;
}

export const applicationService = {
  async getAllApplications(): Promise<Application[]> {
    const response = await api.get('/candidaturas');
    return response.data;
  },

  async getApplicationById(id: number): Promise<Application | null> {
    try {
      const response = await api.get(`/candidaturas/${id}`);
      return response.data;
    } catch {
      return null;
    }
  },

  async createApplication(data: CreateApplicationData): Promise<Application> {
    const response = await api.post('/candidaturas', data);
    return response.data;
  },

  async updateApplication(id: number, data: UpdateApplicationData): Promise<Application> {
    const response = await api.put(`/candidaturas/${id}`, data);
    return response.data;
  },

  async updateApplicationStatus(id: number, status: 'aprovada' | 'rejeitada', observacoes?: string): Promise<Application> {
    const response = await api.put(`/candidaturas/${id}/status`, { status, observacoes });
    return response.data;
  },

  async deleteApplication(id: number): Promise<boolean> {
    await api.delete(`/candidaturas/${id}`);
    return true;
  },

  async getApplicationStats(): Promise<ApplicationStats> {
    const response = await api.get('/candidaturas/estatisticas');
    return response.data;
  },

  async getApplicationsByStatus(status: string): Promise<Application[]> {
    const response = await api.get(`/candidaturas?status=${status}`);
    return response.data;
  },

  async getApplicationsByCourse(courseId: number): Promise<Application[]> {
    const response = await api.get(`/candidaturas?curso_id=${courseId}`);
    return response.data;
  },

  async checkApplicationStatus(code: string): Promise<Application> {
    const response = await api.get(`/candidaturas/codigo/${code}`);
    return response.data;
  }
}; 