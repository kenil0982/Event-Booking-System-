import { api, AUTH_EXPIRED_EVENT, getErrorMessage, readStoredAuth } from '../services/api';
import { authService } from '../services/authService';
import { bookingService } from '../services/bookingService';
import { eventService } from '../services/eventService';

describe('api client', () => {
  const requestHandler = api.interceptors.request.handlers[0].fulfilled;
  const errorHandler = api.interceptors.response.handlers[0].rejected;

  it('reads stored auth safely', () => {
    expect(readStoredAuth()).toBeNull();
    localStorage.setItem('etb_auth', '{not json');
    expect(readStoredAuth()).toBeNull();
    localStorage.setItem('etb_auth', JSON.stringify({ token: 't1' }));
    expect(readStoredAuth()).toEqual({ token: 't1' });
  });

  it('attaches the bearer token when logged in', () => {
    expect(requestHandler({ headers: {} }).headers.Authorization).toBeUndefined();
    localStorage.setItem('etb_auth', JSON.stringify({ token: 't1' }));
    expect(requestHandler({ headers: {} }).headers.Authorization).toBe('Bearer t1');
  });

  it('emits an auth-expired event on 401 responses for logged-in users', async () => {
    const listener = jest.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, listener);
    localStorage.setItem('etb_auth', JSON.stringify({ token: 't1' }));

    const error = { response: { status: 401 } };
    await expect(errorHandler(error)).rejects.toBe(error);
    await expect(errorHandler({ response: { status: 500 } })).rejects.toBeTruthy();

    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
  });

  it('builds readable error messages', () => {
    expect(getErrorMessage({ response: { data: { errors: [{ message: 'A' }, { message: 'B' }] } } })).toBe('A. B');
    expect(getErrorMessage({ response: { data: { message: 'Nope' } } })).toBe('Nope');
    expect(getErrorMessage({ message: 'Network Error' })).toMatch(/unable to reach the server/i);
    expect(getErrorMessage({}, 'Fallback')).toBe('Fallback');
  });
});

describe('service wrappers', () => {
  beforeEach(() => {
    jest.spyOn(api, 'get').mockResolvedValue({ data: { user: 'U', events: ['E'], event: 'E1', bookings: ['B'] } });
    jest.spyOn(api, 'post').mockResolvedValue({ data: { user: 'U', token: 'T', event: 'E1', booking: 'B1' } });
    jest.spyOn(api, 'put').mockResolvedValue({ data: { event: 'E2' } });
    jest.spyOn(api, 'delete').mockResolvedValue({});
  });

  afterEach(() => jest.restoreAllMocks());

  it('calls the auth endpoints', async () => {
    expect(await authService.register({ name: 'n' })).toBe('U');
    expect(api.post).toHaveBeenCalledWith('/auth/register', { name: 'n' });
    expect(await authService.login({ email: 'e' })).toEqual(expect.objectContaining({ token: 'T' }));
    expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'e' });
    expect(await authService.me()).toBe('U');
    expect(api.get).toHaveBeenCalledWith('/auth/me');
  });

  it('calls the event endpoints', async () => {
    expect(await eventService.list()).toEqual(['E']);
    expect(api.get).toHaveBeenCalledWith('/events', { params: {} });
    await eventService.list({ includePast: true });
    expect(api.get).toHaveBeenCalledWith('/events', { params: { includePast: true } });
    expect(await eventService.search({ name: 'x' })).toEqual(['E']);
    expect(api.get).toHaveBeenCalledWith('/events/search', { params: { name: 'x' } });
    expect(await eventService.get('1')).toBe('E1');
    expect(api.get).toHaveBeenCalledWith('/events/1');
    expect(await eventService.create({ a: 1 })).toBe('E1');
    expect(api.post).toHaveBeenCalledWith('/events', { a: 1 });
    expect(await eventService.update('1', { a: 2 })).toBe('E2');
    expect(api.put).toHaveBeenCalledWith('/events/1', { a: 2 });
    await eventService.remove('1');
    expect(api.delete).toHaveBeenCalledWith('/events/1');
    expect(await eventService.addSeats('1', 5)).toBe('E1');
    expect(api.post).toHaveBeenCalledWith('/events/1/add-seats', { seats: 5 });
  });

  it('calls the booking endpoints', async () => {
    expect(await bookingService.book('1', 2)).toBe('B1');
    expect(api.post).toHaveBeenCalledWith('/events/1/book', { tickets: 2 });
    expect(await bookingService.myBookings()).toEqual(['B']);
    expect(api.get).toHaveBeenCalledWith('/bookings/me');
    expect(await bookingService.cancel('b1')).toBe('B1');
    expect(api.post).toHaveBeenCalledWith('/bookings/b1/cancel');
  });
});
