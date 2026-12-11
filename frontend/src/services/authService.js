import { api } from './api';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data.user;
  },
  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },
  async me() {
    const { data } = await api.get('/auth/me');
    return data.user;
  },
};
