import { api } from './api';

export interface Event {
  id: number;
  titulo: string;
  descricao: string;
  data_inicio: string;
  data_fim?: string;
  local?: string;
  imagem_url?: string;
  data_criacao?: string;
  organizador_id?: number;
  status: 'agendado' | 'em_andamento' | 'concluido' | 'cancelado';
  organizador_nome?: string;
}

export interface CreateEventData {
  titulo: string;
  descricao: string;
  data_inicio: string;
  data_fim?: string;
  local?: string;
  imagem_url?: string;
  organizador_id?: number;
  status?: 'agendado' | 'em_andamento' | 'concluido' | 'cancelado';
}

export interface UpdateEventData extends Partial<CreateEventData> {}

export const eventService = {
  async getAllEvents(): Promise<Event[]> {
    const response = await api.get('/eventos');
    return response.data;
  },
  async getEventById(id: number): Promise<Event | null> {
    try {
      const response = await api.get(`/eventos/${id}`);
      return response.data;
    } catch {
      return null;
    }
  },
  async createEvent(data: CreateEventData): Promise<Event> {
    const response = await api.post('/eventos', data);
    return response.data;
  },
  async updateEvent(id: number, data: UpdateEventData): Promise<Event> {
    const response = await api.put(`/eventos/${id}`, data);
    return response.data;
  },
  async deleteEvent(id: number): Promise<boolean> {
    await api.delete(`/eventos/${id}`);
    return true;
  },
  async getUpcomingEvents(): Promise<Event[]> {
    const response = await api.get('/eventos/proximos');
    return response.data;
  }
}; 