import api from './api';

export interface ThemePayload {
  theme: {
    primaryColor: string;
    secondaryColor: string;
    logo?: string;
    accentColor?: string;
    surfaceColor?: string;
    textPrimary?: string;
    textSecondary?: string;
  };
  emailConfig?: {
    email?: string;
    appPassword?: string;
  };
}

class ThemeService {
  async getPublicTheme(): Promise<ThemePayload> {
    const res = await api.get('/theme/public');
    return res.data;
  }

  async getTheme(): Promise<ThemePayload> {
    const res = await api.get('/theme');
    return res.data;
  }

  async updateTheme(data: ThemePayload): Promise<{ message: string; data: ThemePayload }> {
    const res = await api.put('/theme', data);
    return res.data;
  }

  async uploadLogo(file: File): Promise<{ message: string; data: ThemePayload }> {
    const form = new FormData();
    form.append('file', file);
    const res = await api.post('/theme/logo', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  }
}

export const themeService = new ThemeService();


