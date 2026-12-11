import request from 'supertest';
import { createApp } from '../app';
import { prisma } from '../config/prisma';
import { auth, createEventInDb, pastDate, registerAndLogin, resetDatabase } from './helpers';

const app = createApp();

let owner: { token: string; userId: string };

const seatsOf = async (eventId: string) =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).availableSeats;

const cancel = (bookingId: string, token = owner.token) =>
  request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth(token));

async function bookTickets(tickets: number, availableSeats = 10) {
  const event = await createEventInDb({ availableSeats, ticketPrice: 500 });
  const res = await request(app)
    .post(`/api/events/${event.id}/book`)
    .set(auth(owner.token))
    .send({ tickets })
    .expect(201);
  return { event, bookingId: res.body.booking.id as string };
}

beforeEach(async () => {
  await resetDatabase();
  owner = await registerAndLogin(app);
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/bookings/:id/cancel', () => {
  it('successfully cancels an eligible booking', async () => {
    const { bookingId } = await bookTickets(2);

    const res = await cancel(bookingId);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Booking cancelled');
    expect(res.body.booking).toMatchObject({ id: bookingId, status: 'CANCELLED', canCancel: false });
    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } });
    expect(stored.status).toBe('CANCELLED');
  });

  it('restores seats after cancellation', async () => {
    const { event, bookingId } = await bookTickets(3, 10);
    expect(await seatsOf(event.id)).toBe(7);

    await cancel(bookingId).expect(200);

    expect(await seatsOf(event.id)).toBe(10);
  });

  it('rejects cancellation by another user without modifying availability', async () => {
    const { event, bookingId } = await bookTickets(2, 10);
    const intruder = await registerAndLogin(app);

    const res = await cancel(bookingId, intruder.token);

    expect(res.status).toBe(403);
    expect(await seatsOf(event.id)).toBe(8);
    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } });
    expect(stored.status).toBe('CONFIRMED');
  });

  it('rejects cancellation after the event starts without modifying availability', async () => {
    const { event, bookingId } = await bookTickets(2, 10);
    await prisma.event.update({ where: { id: event.id }, data: { dateTime: pastDate(1) } });

    const res = await cancel(bookingId);

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/started/i);
    expect(await seatsOf(event.id)).toBe(8);
    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } });
    expect(stored.status).toBe('CONFIRMED');
  });

  it('rejects repeated cancellation and restores seats only once', async () => {
    const { event, bookingId } = await bookTickets(2, 10);
    await cancel(bookingId).expect(200);

    const res = await cancel(bookingId);

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already cancelled/i);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('restores seats only once when cancellations race', async () => {
    const { event, bookingId } = await bookTickets(4, 10);

    const results = await Promise.all([cancel(bookingId), cancel(bookingId), cancel(bookingId)]);

    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    expect(results.filter((r) => r.status === 409)).toHaveLength(2);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 404 for a non-existent booking', async () => {
    const res = await cancel('00000000-0000-0000-0000-000000000000');

    expect(res.status).toBe(404);
  });

  it('returns 404 for a malformed booking id', async () => {
    const res = await cancel('not-a-uuid');

    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const { bookingId } = await bookTickets(1);

    const res = await request(app).post(`/api/bookings/${bookingId}/cancel`);

    expect(res.status).toBe(401);
  });

  it('shows the cancelled status in My Bookings', async () => {
    const { bookingId } = await bookTickets(1);
    await cancel(bookingId).expect(200);

    const res = await request(app).get('/api/bookings/me').set(auth(owner.token));

    expect(res.body.bookings[0]).toMatchObject({ id: bookingId, status: 'CANCELLED', canCancel: false });
  });
});
