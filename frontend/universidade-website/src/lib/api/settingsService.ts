import api from './api';

export type SystemSettings = {
  enable_courses: boolean;
  enable_events: boolean;
  enable_news: boolean;
  enable_gallery: boolean;
  enable_testimonials: boolean;
  enable_applications: boolean;
  enable_contacts: boolean;
  updated_at?: string | null;
};

export const settingsService = {
  async get(): Promise<SystemSettings> {
    const { data } = await api.get('/settings');
    return data as SystemSettings;
  },
  async update(payload: Partial<SystemSettings>): Promise<SystemSettings> {
    const { data } = await api.put('/settings', payload);
    return data as SystemSettings;
  },
};


