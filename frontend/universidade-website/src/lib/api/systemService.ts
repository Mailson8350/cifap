import api from './api';

export const systemService = {
  async requestShutdown(password: string) {
    const { data } = await api.post('/system/shutdown/request', { password });
    return data;
  },
  async confirmShutdown(otp: string) {
    const { data } = await api.post('/system/shutdown/confirm', { otp });
    return data;
  }
};


