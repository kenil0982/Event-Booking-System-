import request from 'supertest';
import { createApp } from '../app';
import { prisma } from '../config/prisma';
import {
  auth,
  createAdminAndLogin,
  createEventInDb,
  pastDate,
  registerAndLogin,
  resetDatabase,
} from './helpers';

const app = createApp();

let userToken: string;
let userId: string;

const book = (eventId: string, body: unknown, token = userToken) =>
  request(app).post(`/api/events/${eventId}/book`).set(auth(token)).send(body as object);

const seatsOf = async (eventId: string) =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).availableSeats;

beforeEach(async () => {
  await resetDatabase();
  ({ token: userToken, userId } = await registerAndLogin(app));
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/events/:id/book', () => {
  it('books one ticket successfully', async () => {
    const event = await createEventInDb({ ticketPrice: 500, availableSeats: 10 });

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Booking confirmed');
    expect(res.body.booking).toMatchObject({
      tickets: 1,
      totalPrice: 500,
      ticketPriceAtBooking: 500,
      status: 'CONFIRMED',
    });
    expect(res.body.booking.id).toEqual(expect.any(String));
  });

  it('books multiple tickets and calculates the total price', async () => {
    const event = await createEventInDb({ ticketPrice: 500, availableSeats: 10 });

    const res = await book(event.id, { tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({ tickets: 2, totalPrice: 1000, status: 'CONFIRMED' });
  });

  it('calculates totals correctly for decimal prices', async () => {
    const event = await createEventInDb({ ticketPrice: 199.99, availableSeats: 10 });

    const res = await book(event.id, { tickets: 3 });

    expect(res.body.booking.totalPrice).toBe(599.97);
  });

  it('stores successful bookings in the database', async () => {
    const event = await createEventInDb({ ticketPrice: 250, availableSeats: 10 });

    const res = await book(event.id, { tickets: 4 });

    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: res.body.booking.id } });
    expect(stored).toMatchObject({ userId, eventId: event.id, tickets: 4, status: 'CONFIRMED' });
    expect(Number(stored.totalPrice)).toBe(1000);
    expect(Number(stored.ticketPriceAtBooking)).toBe(250);
  });

  it('decreases available seats correctly', async () => {
    const event = await createEventInDb({ availableSeats: 10 });

    await book(event.id, { tickets: 3 }).expect(201);
    await book(event.id, { tickets: 2 }).expect(201);

    expect(await seatsOf(event.id)).toBe(5);
  });

  it('allows booking all remaining seats', async () => {
    const event = await createEventInDb({ availableSeats: 3 });

    await book(event.id, { tickets: 3 }).expect(201);

    expect(await seatsOf(event.id)).toBe(0);
  });

  it.each([
    ['zero tickets', 0],
    ['negative tickets', -2],
    ['decimal tickets', 1.5],
    ['string tickets', 'two'],
    ['missing tickets', undefined],
  ])('rejects %s without changing availability', async (_label, tickets) => {
    const event = await createEventInDb({ availableSeats: 10 });

    const res = await book(event.id, { tickets });

    expect(res.status).toBe(400);
    expect(await seatsOf(event.id)).toBe(10);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('rejects tickets exceeding availability without changing availability', async () => {
    const event = await createEventInDb({ availableSeats: 2 });

    const res = await book(event.id, { tickets: 3 });

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/only 2 seats/i);
    expect(await seatsOf(event.id)).toBe(2);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('rejects booking a sold-out event', async () => {
    const event = await createEventInDb({ availableSeats: 0 });

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/sold out/i);
  });

  it('rejects bookings for past events', async () => {
    const event = await createEventInDb({ dateTime: pastDate(1), availableSeats: 10 });

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already started|past/i);
    expect(await seatsOf(event.id)).toBe(10);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('returns 404 for a non-existent event', async () => {
    const res = await book('00000000-0000-0000-0000-000000000000', { tickets: 1 });

    expect(res.status).toBe(404);
  });

  it('returns 404 for a malformed event id', async () => {
    const res = await book('not-a-uuid', { tickets: 1 });

    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const event = await createEventInDb();

    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });

    expect(res.status).toBe(401);
  });

  it('preserves the booking-time ticket price after the event price changes', async () => {
    const event = await createEventInDb({ ticketPrice: 500, availableSeats: 10 });
    const { token: adminToken } = await createAdminAndLogin(app);

    const res = await book(event.id, { tickets: 2 });
    await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth(adminToken))
      .send({ ticketPrice: 900 })
      .expect(200);

    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: res.body.booking.id } });
    expect(Number(stored.ticketPriceAtBooking)).toBe(500);
    expect(Number(stored.totalPrice)).toBe(1000);

    const second = await book(event.id, { tickets: 1 });
    expect(second.body.booking.ticketPriceAtBooking).toBe(900);

    const mine = await request(app).get('/api/bookings/me').set(auth(userToken));
    const first = mine.body.bookings.find((b: { id: string }) => b.id === res.body.booking.id);
    expect(first).toMatchObject({ ticketPriceAtBooking: 500, totalPrice: 1000 });
  });

  it('prevents simultaneous booking requests from overselling seats', async () => {
    const event = await createEventInDb({ availableSeats: 5 });
    const users = await Promise.all(Array.from({ length: 10 }, () => registerAndLogin(app)));

    const results = await Promise.all(users.map((u) => book(event.id, { tickets: 1 }, u.token)));

    const succeeded = results.filter((r) => r.status === 201);
    const rejected = results.filter((r) => r.status === 409);
    expect(succeeded).toHaveLength(5);
    expect(rejected).toHaveLength(5);
    expect(await seatsOf(event.id)).toBe(0);
    expect(await prisma.booking.count({ where: { eventId: event.id } })).toBe(5);
  });

  it('prevents concurrent multi-ticket requests from exceeding availability', async () => {
    const event = await createEventInDb({ availableSeats: 5 });

    const results = await Promise.all([
      book(event.id, { tickets: 3 }),
      book(event.id, { tickets: 3 }),
      book(event.id, { tickets: 3 }),
    ]);

    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(await seatsOf(event.id)).toBe(2);
  });
});

describe('GET /api/bookings/me', () => {
  it('returns the current user booking history with event details', async () => {
    const event = await createEventInDb({ name: 'My Show', venue: 'Hall A', ticketPrice: 300 });
    await book(event.id, { tickets: 2 }).expect(201);

    const res = await request(app).get('/api/bookings/me').set(auth(userToken));

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(1);
    expect(res.body.bookings[0]).toMatchObject({
      tickets: 2,
      totalPrice: 600,
      status: 'CONFIRMED',
      canCancel: true,
      event: { id: event.id, name: 'My Show', venue: 'Hall A' },
    });
    expect(res.body.bookings[0].bookingDate).toEqual(expect.any(String));
    expect(res.body.bookings[0].event.dateTime).toEqual(expect.any(String));
  });

  it('does not expose other users bookings', async () => {
    const event = await createEventInDb();
    const other = await registerAndLogin(app);
    await book(event.id, { tickets: 1 }, other.token).expect(201);
    await book(event.id, { tickets: 2 }).expect(201);

    const res = await request(app).get('/api/bookings/me').set(auth(userToken));

    expect(res.body.bookings).toHaveLength(1);
    expect(res.body.bookings[0].tickets).toBe(2);
  });

  it('returns an empty list when the user has no bookings', async () => {
    const res = await request(app).get('/api/bookings/me').set(auth(userToken));

    expect(res.status).toBe(200);
    expect(res.body.bookings).toEqual([]);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/bookings/me');

    expect(res.status).toBe(401);
  });
});
