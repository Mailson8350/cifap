import { api } from './api';

export interface CourseDocument {
  id: number;
  curso_id: number;
  titulo?: string;
  filename: string;
  original_name: string;
  mime_type?: string;
  tamanho?: number;
  url: string;
  criado_em?: string;
}

export interface Course {
  id: number;
  nome: string;
  descricao: string;
  area?: string;
  duracao?: string;
  coordenador_id?: number;
  coordenador_nome?: string;
  status: 'ativo' | 'inativo';
  data_criacao?: string;
  documentos?: CourseDocument[];
}

export interface CreateCourseData {
  nome: string;
  descricao: string;
  area?: string;
  duracao?: string;
  coordenador_id?: number;
  status?: 'ativo' | 'inativo';
}

export interface UpdateCourseData {
  nome?: string;
  descricao?: string;
  area?: string;
  duracao?: string;
  coordenador_id?: number;
  status?: 'ativo' | 'inativo';
}

export const courseService = {
  async getAllCourses(): Promise<Course[]> {
    try {
      const response = await api.get('/cursos');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar cursos:', error);
      return [];
    }
  },

  async getCourseById(id: number): Promise<Course | null> {
    try {
      const response = await api.get(`/cursos/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar curso ${id}:`, error);
      return null;
    }
  },

  async getCoursesByDepartment(area: string): Promise<Course[]> {
    try {
      const response = await api.get(`/cursos?area=${encodeURIComponent(area)}`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar cursos da área ${area}:`, error);
      return [];
    }
  },

  async getActiveCourses(): Promise<Course[]> {
    try {
      const response = await api.get('/cursos/ativos');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar cursos ativos:', error);
      return [];
    }
  },

  async searchCourses(query: string): Promise<Course[]> {
    try {
      const response = await api.get(`/cursos?search=${encodeURIComponent(query)}`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao pesquisar cursos:`, error);
      return [];
    }
  },

  async getAreas(): Promise<string[]> {
    try {
      const response = await api.get('/cursos/areas');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar áreas:', error);
      return [];
    }
  },

  async createCourse(courseData: CreateCourseData): Promise<Course | null> {
    try {
      const response = await api.post('/cursos', courseData);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar curso:', error);
      throw error;
    }
  },

  async updateCourse(id: number, courseData: UpdateCourseData): Promise<Course | null> {
    try {
      const response = await api.put(`/cursos/${id}`, courseData);
      return response.data;
    } catch (error) {
      console.error(`Erro ao atualizar curso ${id}:`, error);
      throw error;
    }
  },

  async getCourseDocuments(courseId: number): Promise<CourseDocument[]> {
    try {
      const response = await api.get(`/cursos/${courseId}/documentos`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao carregar documentos do curso ${courseId}:`, error);
      return [];
    }
  },

  async uploadCourseDocument(courseId: number, file: File, title?: string): Promise<CourseDocument> {
    const formData = new FormData();
    formData.append('file', file);
    if (title) {
      formData.append('titulo', title);
    }

    const response = await api.post(`/cursos/${courseId}/documentos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    return response.data;
  },

  async deleteCourseDocument(courseId: number, documentId: number): Promise<void> {
    await api.delete(`/cursos/${courseId}/documentos/${documentId}`);
  },

  async deleteCourse(id: number): Promise<boolean> {
    try {
      await api.delete(`/cursos/${id}`);
      return true;
    } catch (error) {
      console.error(`Erro ao excluir curso ${id}:`, error);
      throw error;
    }
  }
}; 