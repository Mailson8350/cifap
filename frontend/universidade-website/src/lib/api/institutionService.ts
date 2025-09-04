import api from './api';

export type Institution = {
  id: number;
  name: string;
  acronym?: string | null;
  contact_email?: string | null;
  active: boolean;
  created_at?: string;
  updated_at?: string;
};

export const institutionService = {
  async list(): Promise<Institution[]> {
    const { data } = await api.get('/institutions');
    return data as Institution[];
  },
  async create(payload: Partial<Institution>): Promise<Institution> {
    const { data } = await api.post('/institutions', payload);
    return data as Institution;
  },
  async update(id: number, payload: Partial<Institution>): Promise<Institution> {
    const { data } = await api.put(`/institutions/${id}`, payload);
    return data as Institution;
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/institutions/${id}`);
  },
  async createAdmin(id: number, payload: { nome: string; email: string; senha?: string }): Promise<any> {
    const { data } = await api.post(`/institutions/${id}/admins`, payload);
    return data;
  },
  async getSettings(id: number): Promise<any> {
    const { data } = await api.get(`/institutions/${id}/settings`);
    return data;
  },
  async updateSettings(id: number, payload: any): Promise<any> {
    const { data } = await api.put(`/institutions/${id}/settings`, payload);
    return data;
  },
};


