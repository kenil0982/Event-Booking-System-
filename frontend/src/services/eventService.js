import { api } from './api';

export const eventService = {
  async list({ includePast = false } = {}) {
    const { data } = await api.get('/events', { params: includePast ? { includePast: true } : {} });
    return data.events;
  },
  async search(params) {
    const { data } = await api.get('/events/search', { params });
    return data.events;
  },
  async get(id) {
    const { data } = await api.get(`/events/${id}`);
    return data.event;
  },
  async create(payload) {
    const { data } = await api.post('/events', payload);
    return data.event;
  },
  async update(id, payload) {
    const { data } = await api.put(`/events/${id}`, payload);
    return data.event;
  },
  async remove(id) {
    await api.delete(`/events/${id}`);
  },
  async addSeats(id, seats) {
    const { data } = await api.post(`/events/${id}/add-seats`, { seats });
    return data.event;
  },
};
