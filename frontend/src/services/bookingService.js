import { api } from './api';

export const bookingService = {
  async book(eventId, tickets) {
    const { data } = await api.post(`/events/${eventId}/book`, { tickets });
    return data.booking;
  },
  async myBookings() {
    const { data } = await api.get('/bookings/me');
    return data.bookings;
  },
  async cancel(bookingId) {
    const { data } = await api.post(`/bookings/${bookingId}/cancel`);
    return data.booking;
  },
};
