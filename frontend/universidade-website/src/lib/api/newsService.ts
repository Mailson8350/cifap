import { api } from './api';

export interface News {
  id: number;
  titulo: string;
  conteudo: string;
  imagem_url?: string;
  data_publicacao?: string;
  data_atualizacao?: string;
  autor_id?: number;
  autor_nome?: string;
  status: 'rascunho' | 'publicado' | 'arquivado';
}

export interface CreateNewsData {
  titulo: string;
  conteudo: string;
  imagem_url?: string;
  autor_id: number;
  status?: 'rascunho' | 'publicado' | 'arquivado';
}

export interface UpdateNewsData {
  titulo?: string;
  conteudo?: string;
  imagem_url?: string;
  status?: 'rascunho' | 'publicado' | 'arquivado';
}

export const newsService = {
  async getAllNews(): Promise<News[]> {
    try {
      const response = await api.get('/noticias');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar notícias:', error);
      return [];
    }
  },

  async getNewsById(id: number): Promise<News | null> {
    try {
      const response = await api.get(`/noticias/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar notícia ${id}:`, error);
      return null;
    }
  },

  async getPublishedNews(): Promise<News[]> {
    try {
      const response = await api.get('/noticias/publicadas');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar notícias publicadas:', error);
      return [];
    }
  },

  async createNews(data: CreateNewsData): Promise<News | null> {
    try {
      const response = await api.post('/noticias', data);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar notícia:', error);
      throw error;
    }
  },

  async updateNews(id: number, data: UpdateNewsData): Promise<News | null> {
    try {
      const response = await api.put(`/noticias/${id}`, data);
      return response.data;
    } catch (error) {
      console.error(`Erro ao atualizar notícia ${id}:`, error);
      throw error;
    }
  },

  async deleteNews(id: number): Promise<boolean> {
    try {
      await api.delete(`/noticias/${id}`);
      return true;
    } catch (error) {
      console.error(`Erro ao excluir notícia ${id}:`, error);
      throw error;
    }
  }
}; 