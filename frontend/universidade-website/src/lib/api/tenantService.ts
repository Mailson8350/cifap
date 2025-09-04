import api from './api';

export const tenantService = {
  async resolve(host?: string): Promise<{ found: boolean; institution?: any }> {
    const { data } = await api.get('/tenants/resolve', { params: { host } });
    return data;
  }
};


