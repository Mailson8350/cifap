import { api } from './api';

export interface User {
  id: number;
  nome: string;
  email: string;
  cargo?: string;
  data_criacao?: string;
  ultimo_acesso?: string;
  ativo: boolean;
}

export interface UpdateUserData {
  nome?: string;
  email?: string;
  cargo?: string;
  ativo?: boolean;
}

export interface UserStats {
  totalLogins: number;
  lastLogin: string;
  sessionsActive: number;
  passwordChanged: string;
  profileUpdates: number;
  accountAge: number;
  lastActivity: string;
}

export interface UserActivity {
  id: number;
  action: string;
  timestamp: string;
  ip: string;
  device: string;
  location: string;
  status: 'success' | 'warning' | 'error';
}

export interface UserProfile extends User {
  bio?: string;
  location?: string;
  website?: string;
  phone?: string;
  department?: string;
  role?: string;
  permissions?: string[];
  preferences?: {
    language: string;
    timezone: string;
    notifications: boolean;
    theme: string;
  };
}

export const userService = {
  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await api.get('/usuarios/me');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar usuário atual:', error);
      return null;
    }
  },

  async getUserById(id: number): Promise<User | null> {
    try {
      const response = await api.get(`/usuarios/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar usuário ${id}:`, error);
      return null;
    }
  },

  async getUserProfile(id: number): Promise<UserProfile | null> {
    try {
      const response = await api.get(`/usuarios/${id}/profile`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar perfil do usuário ${id}:`, error);
      return null;
    }
  },

  async getUserStats(id: number): Promise<UserStats | null> {
    try {
      const response = await api.get(`/usuarios/${id}/stats`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar estatísticas do usuário ${id}:`, error);
      return null;
    }
  },

  async getUserActivity(id: number): Promise<UserActivity[]> {
    try {
      const response = await api.get(`/usuarios/${id}/activity`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar atividade do usuário ${id}:`, error);
      return [];
    }
  },

  async updateUser(id: number, userData: UpdateUserData): Promise<User | null> {
    try {
      const response = await api.put(`/usuarios/${id}`, userData);
      return response.data;
    } catch (error) {
      console.error(`Erro ao atualizar usuário ${id}:`, error);
      throw error;
    }
  },

  async getAllUsers(): Promise<User[]> {
    try {
      const response = await api.get('/usuarios');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      return [];
    }
  },

  async createUser(userData: {
    nome: string;
    email: string;
    cargo?: string;
    senha: string;
  }): Promise<User | null> {
    try {
      const response = await api.post('/usuarios', userData);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      throw error;
    }
  },

  async deleteUser(id: number): Promise<boolean> {
    try {
      await api.delete(`/usuarios/${id}`);
      return true;
    } catch (error) {
      console.error(`Erro ao deletar usuário ${id}:`, error);
      throw error;
    }
  }
}; 