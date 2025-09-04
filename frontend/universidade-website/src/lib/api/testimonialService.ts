import api from './api';

// Serviço de testemunhas - versão atualizada
export interface Testimonial {
  id: number;
  nome: string;
  cargo: string;
  conteudo: string;
  imagem_url?: string;
  avaliacao: number;
  publicado: boolean;
  data_criacao: string;
}

export const testimonialService = {
  // Buscar todas as testemunhas
  getAllTestimonials: async (): Promise<Testimonial[]> => {
    try {
      const response = await api.get('/testemunhos');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar testemunhas:', error);
      return [];
    }
  },

  // Buscar apenas testemunhas publicadas
  getPublishedTestimonials: async (): Promise<Testimonial[]> => {
    try {
      const response = await api.get('/testemunhos/publicados');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar testemunhas publicadas:', error);
      return [];
    }
  },

  // Buscar uma testemunha específica
  getTestimonialById: async (id: number): Promise<Testimonial | null> => {
    try {
      const response = await api.get(`/testemunhos/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar testemunha:', error);
      return null;
    }
  },

  // Criar nova testemunha
  createTestimonial: async (testimonialData: Omit<Testimonial, 'id' | 'data_criacao'>): Promise<Testimonial | null> => {
    try {
      const response = await api.post('/testemunhos', testimonialData);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar testemunha:', error);
      return null;
    }
  },

  // Atualizar testemunha
  updateTestimonial: async (id: number, testimonialData: Partial<Testimonial>): Promise<Testimonial | null> => {
    try {
      const response = await api.put(`/testemunhos/${id}`, testimonialData);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar testemunha:', error);
      return null;
    }
  },

  // Excluir testemunha
  deleteTestimonial: async (id: number): Promise<boolean> => {
    try {
      await api.delete(`/testemunhos/${id}`);
      return true;
    } catch (error) {
      console.error('Erro ao excluir testemunha:', error);
      return false;
    }
  },

  // Alternar status de publicação
  togglePublish: async (id: number): Promise<Testimonial | null> => {
    try {
      const response = await api.patch(`/testemunhos/${id}/toggle-publish`);
      return response.data;
    } catch (error) {
      console.error('Erro ao alternar publicação:', error);
      return null;
    }
  }
}; 