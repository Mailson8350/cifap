import { api } from './api';

export interface GalleryItem {
  id: number;
  titulo: string;
  descricao?: string;
  imagem_url: string;
  categoria?: string;
  publicado: boolean;
  data_criacao?: string;
}

export interface CreateGalleryItemData {
  titulo: string;
  descricao?: string;
  imagem_url: string;
  categoria?: string;
  publicado?: boolean;
}

export interface UpdateGalleryItemData {
  titulo?: string;
  descricao?: string;
  imagem_url?: string;
  categoria?: string;
  publicado?: boolean;
}

export interface UploadResponse {
  success: boolean;
  filename: string;
  url: string;
}

export const galleryService = {
  async getAllGalleryItems(): Promise<GalleryItem[]> {
    try {
      const response = await api.get('/galeria');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar itens da galeria:', error);
      return [];
    }
  },

  async getGalleryItemById(id: number): Promise<GalleryItem | null> {
    try {
      const response = await api.get(`/galeria/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar item da galeria ${id}:`, error);
      return null;
    }
  },

  async getPublishedGalleryItems(): Promise<GalleryItem[]> {
    try {
      const response = await api.get('/galeria/publicados');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar itens publicados da galeria:', error);
      return [];
    }
  },

  async getGalleryItemsByCategory(category: string): Promise<GalleryItem[]> {
    try {
      const response = await api.get(`/galeria/categoria/${encodeURIComponent(category)}`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar itens da galeria por categoria ${category}:`, error);
      return [];
    }
  },

  async uploadImage(file: File): Promise<UploadResponse | null> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/galeria/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000, // 30 segundos de timeout
      });

      return response.data;
    } catch (error: any) {
      console.error('Erro ao fazer upload da imagem:', error);
      
      // Melhorar mensagens de erro
      if (error.code === 'ERR_NETWORK') {
        throw new Error('Erro de conexão. Verifique se o servidor está rodando.');
      } else if (error.response?.status === 413) {
        throw new Error('Arquivo muito grande. Tamanho máximo: 16MB');
      } else if (error.response?.status === 400) {
        throw new Error('Tipo de arquivo não permitido');
      } else if (error.response?.data?.error) {
        throw new Error(error.response.data.error);
      }
      
      throw error;
    }
  },

  async createGalleryItem(data: CreateGalleryItemData): Promise<GalleryItem | null> {
    try {
      const response = await api.post('/galeria', data);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar item da galeria:', error);
      throw error;
    }
  },

  async updateGalleryItem(id: number, data: UpdateGalleryItemData): Promise<GalleryItem | null> {
    try {
      const response = await api.put(`/galeria/${id}`, data);
      return response.data;
    } catch (error) {
      console.error(`Erro ao atualizar item da galeria ${id}:`, error);
      throw error;
    }
  },

  async deleteGalleryItem(id: number): Promise<boolean> {
    try {
      await api.delete(`/galeria/${id}`);
      return true;
    } catch (error) {
      console.error(`Erro ao excluir item da galeria ${id}:`, error);
      throw error;
    }
  },

  async togglePublishStatus(id: number): Promise<GalleryItem | null> {
    try {
      const response = await api.patch(`/galeria/${id}/toggle-publish`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao alterar status de publicação do item ${id}:`, error);
      throw error;
    }
  },

  async getCategories(): Promise<string[]> {
    try {
      const response = await api.get('/galeria/categorias');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar categorias da galeria:', error);
      return [];
    }
  }
}; 

export async function uploadAnyImage(file: File): Promise<string | null> {
  const result = await galleryService.uploadImage(file);
  return result?.url ?? null;
}