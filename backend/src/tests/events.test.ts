import request from 'supertest';
import { createApp } from '../app';
import { prisma } from '../config/prisma';
import {
  auth,
  createAdminAndLogin,
  createEventInDb,
  futureDate,
  pastDate,
  registerAndLogin,
  resetDatabase,
} from './helpers';

const app = createApp();

let adminToken: string;
let userToken: string;

const validEvent = () => ({
  eventCode: 'CONC-001',
  name: 'Rock Concert',
  venue: 'City Arena',
  category: 'Music',
  dateTime: futureDate(30).toISOString(),
  ticketPrice: 500,
  availableSeats: 100,
});

beforeEach(async () => {
  await resetDatabase();
  adminToken = (await createAdminAndLogin(app)).token;
  userToken = (await registerAndLogin(app)).token;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/events (create)', () => {
  it('creates an event successfully as admin', async () => {
    const res = await request(app).post('/api/events').set(auth(adminToken)).send(validEvent());

    expect(res.status).toBe(201);
    expect(res.body.event).toMatchObject({
      eventCode: 'CONC-001',
      name: 'Rock Concert',
      venue: 'City Arena',
      category: 'Music',
      ticketPrice: 500,
      availableSeats: 100,
    });
    expect(res.body.event.id).toEqual(expect.any(String));
    expect(await prisma.event.count()).toBe(1);
  });

  it('rejects duplicate event codes', async () => {
    await request(app).post('/api/events').set(auth(adminToken)).send(validEvent()).expect(201);

    const res = await request(app)
      .post('/api/events')
      .set(auth(adminToken))
      .send({ ...validEvent(), name: 'Another' });

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/event code/i);
    expect(await prisma.event.count()).toBe(1);
  });

  it.each([
    ['missing event code', { eventCode: undefined }],
    ['missing name', { name: undefined }],
    ['blank venue', { venue: '  ' }],
    ['missing category', { category: undefined }],
    ['invalid date', { dateTime: 'not-a-date' }],
    ['past date', { dateTime: pastDate(2).toISOString() }],
    ['negative price', { ticketPrice: -10 }],
    ['non-numeric price', { ticketPrice: 'abc' }],
    ['negative seats', { availableSeats: -1 }],
    ['decimal seats', { availableSeats: 10.5 }],
  ])('rejects invalid event details (%s)', async (_label, override) => {
    const res = await request(app)
      .post('/api/events')
      .set(auth(adminToken))
      .send({ ...validEvent(), ...override });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
    expect(await prisma.event.count()).toBe(0);
  });

  it('rejects event creation by a normal user', async () => {
    const res = await request(app).post('/api/events').set(auth(userToken)).send(validEvent());

    expect(res.status).toBe(403);
    expect(await prisma.event.count()).toBe(0);
  });

  it('rejects event creation without authentication', async () => {
    const res = await request(app).post('/api/events').send(validEvent());

    expect(res.status).toBe(401);
  });
});

describe('PUT /api/events/:id (update)', () => {
  it('updates an event successfully as admin', async () => {
    const event = await createEventInDb({ name: 'Old Name', ticketPrice: 300 });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth(adminToken))
      .send({ name: 'New Name', ticketPrice: 450.5, venue: 'New Venue' });

    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({ name: 'New Name', ticketPrice: 450.5, venue: 'New Venue' });
    const stored = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(stored.name).toBe('New Name');
    expect(Number(stored.ticketPrice)).toBe(450.5);
  });

  it('rejects updating to a duplicate event code', async () => {
    await createEventInDb({ eventCode: 'TAKEN-1' });
    const event = await createEventInDb({ eventCode: 'MINE-1' });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth(adminToken))
      .send({ eventCode: 'TAKEN-1' });

    expect(res.status).toBe(409);
  });

  it('allows keeping the same event code', async () => {
    const event = await createEventInDb({ eventCode: 'SAME-1' });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth(adminToken))
      .send({ eventCode: 'SAME-1', name: 'Renamed' });

    expect(res.status).toBe(200);
  });

  it('rejects invalid update data', async () => {
    const event = await createEventInDb();

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth(adminToken))
      .send({ ticketPrice: -5 });

    expect(res.status).toBe(400);
  });

  it('rejects an empty update body', async () => {
    const event = await createEventInDb();

    const res = await request(app).put(`/api/events/${event.id}`).set(auth(adminToken)).send({});

    expect(res.status).toBe(400);
  });

  it('returns 404 for a non-existent event', async () => {
    const res = await request(app)
      .put('/api/events/00000000-0000-0000-0000-000000000000')
      .set(auth(adminToken))
      .send({ name: 'X' });

    expect(res.status).toBe(404);
  });

  it('rejects event modification by normal users', async () => {
    const event = await createEventInDb({ name: 'Original' });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(auth(userToken))
      .send({ name: 'Hacked' });

    expect(res.status).toBe(403);
    const stored = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(stored.name).toBe('Original');
  });
});

describe('DELETE /api/events/:id', () => {
  it('deletes an event without bookings', async () => {
    const event = await createEventInDb();

    const res = await request(app).delete(`/api/events/${event.id}`).set(auth(adminToken));

    expect(res.status).toBe(200);
    expect(await prisma.event.findUnique({ where: { id: event.id } })).toBeNull();
  });

  it('refuses to delete an event that has booking history', async () => {
    const event = await createEventInDb();
    const user = await prisma.user.findFirstOrThrow({ where: { role: 'USER' } });
    await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 1,
        totalPrice: 500,
        ticketPriceAtBooking: 500,
      },
    });

    const res = await request(app).delete(`/api/events/${event.id}`).set(auth(adminToken));

    expect(res.status).toBe(409);
    expect(await prisma.event.findUnique({ where: { id: event.id } })).not.toBeNull();
    expect(await prisma.booking.count()).toBe(1);
  });

  it('returns 404 when deleting a missing event', async () => {
    const res = await request(app)
      .delete('/api/events/00000000-0000-0000-0000-000000000000')
      .set(auth(adminToken));

    expect(res.status).toBe(404);
  });

  it('rejects deletion by normal users', async () => {
    const event = await createEventInDb();

    const res = await request(app).delete(`/api/events/${event.id}`).set(auth(userToken));

    expect(res.status).toBe(403);
    expect(await prisma.event.count()).toBe(1);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  it('increases available seats', async () => {
    const event = await createEventInDb({ availableSeats: 100 });

    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(auth(adminToken))
      .send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.event.availableSeats).toBe(150);
  });

  it.each([[0], [-5], [2.5], ['ten']])('rejects invalid seat amount %p', async (seats) => {
    const event = await createEventInDb({ availableSeats: 100 });

    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(auth(adminToken))
      .send({ seats });

    expect(res.status).toBe(400);
    const stored = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(stored.availableSeats).toBe(100);
  });

  it('returns 404 for a missing event', async () => {
    const res = await request(app)
      .post('/api/events/00000000-0000-0000-0000-000000000000/add-seats')
      .set(auth(adminToken))
      .send({ seats: 5 });

    expect(res.status).toBe(404);
  });

  it('rejects adding seats by normal users', async () => {
    const event = await createEventInDb({ availableSeats: 100 });

    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(auth(userToken))
      .send({ seats: 50 });

    expect(res.status).toBe(403);
  });
});

describe('GET /api/events', () => {
  it('retrieves only upcoming events ordered by date', async () => {
    await createEventInDb({ name: 'Later', dateTime: futureDate(20) });
    await createEventInDb({ name: 'Sooner', dateTime: futureDate(2) });
    await createEventInDb({ name: 'Past', dateTime: pastDate(3) });

    const res = await request(app).get('/api/events').set(auth(userToken));

    expect(res.status).toBe(200);
    expect(res.body.events.map((e: { name: string }) => e.name)).toEqual(['Sooner', 'Later']);
  });

  it('includes availability flags for sold-out events', async () => {
    await createEventInDb({ name: 'Sold Out', availableSeats: 0 });

    const res = await request(app).get('/api/events').set(auth(userToken));

    expect(res.body.events[0]).toMatchObject({ isSoldOut: true, isBookable: false });
  });

  it('lets admins include past events', async () => {
    await createEventInDb({ name: 'Future' });
    await createEventInDb({ name: 'Past', dateTime: pastDate(3) });

    const adminRes = await request(app).get('/api/events?includePast=true').set(auth(adminToken));
    const userRes = await request(app).get('/api/events?includePast=true').set(auth(userToken));

    expect(adminRes.body.events).toHaveLength(2);
    expect(userRes.body.events).toHaveLength(1);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/events/:id', () => {
  it('returns event details', async () => {
    const event = await createEventInDb({ name: 'Detail Event', ticketPrice: 750 });

    const res = await request(app).get(`/api/events/${event.id}`).set(auth(userToken));

    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({
      id: event.id,
      name: 'Detail Event',
      ticketPrice: 750,
      isSoldOut: false,
      hasStarted: false,
      isBookable: true,
    });
  });

  it('flags past events as started and not bookable', async () => {
    const event = await createEventInDb({ dateTime: pastDate(1) });

    const res = await request(app).get(`/api/events/${event.id}`).set(auth(userToken));

    expect(res.body.event).toMatchObject({ hasStarted: true, isBookable: false });
  });

  it.each([['00000000-0000-0000-0000-000000000000'], ['not-a-uuid']])(
    'returns 404 for unknown id %s',
    async (id) => {
      const res = await request(app).get(`/api/events/${id}`).set(auth(userToken));
      expect(res.status).toBe(404);
    },
  );
});

describe('GET /api/events/search', () => {
  beforeEach(async () => {
    await createEventInDb({
      name: 'Summer Rock Festival',
      venue: 'City Arena',
      category: 'Music',
      ticketPrice: 1200,
      dateTime: futureDate(5),
    });
    await createEventInDb({
      name: 'Jazz Night',
      venue: 'Blue Note Club',
      category: 'Music',
      ticketPrice: 400,
      dateTime: futureDate(15),
    });
    await createEventInDb({
      name: 'Tech Conference',
      venue: 'Convention Center',
      category: 'Conference',
      ticketPrice: 2500,
      dateTime: futureDate(25),
    });
    await createEventInDb({
      name: 'Old Rock Show',
      venue: 'City Arena',
      category: 'Music',
      ticketPrice: 300,
      dateTime: pastDate(5),
    });
  });

  const search = (query: string) =>
    request(app).get(`/api/events/search${query}`).set(auth(userToken));
  const names = (res: request.Response) => res.body.events.map((e: { name: string }) => e.name);

  it('searches by partial, case-insensitive event name', async () => {
    const res = await search('?name=rock');

    expect(res.status).toBe(200);
    expect(names(res)).toEqual(['Summer Rock Festival']);
  });

  it('searches by venue', async () => {
    const res = await search('?venue=arena');

    expect(names(res)).toEqual(['Summer Rock Festival']);
  });

  it('filters by category', async () => {
    const res = await search('?category=music');

    expect(names(res)).toEqual(['Summer Rock Festival', 'Jazz Night']);
  });

  it('filters by date range', async () => {
    const start = futureDate(10).toISOString();
    const end = futureDate(20).toISOString();

    const res = await search(`?startDate=${start}&endDate=${end}`);

    expect(names(res)).toEqual(['Jazz Night']);
  });

  it('treats a date-only end date as inclusive of the whole day', async () => {
    const end = futureDate(15).toISOString().slice(0, 10);

    const res = await search(`?endDate=${end}`);

    expect(names(res)).toEqual(['Summer Rock Festival', 'Jazz Night']);
  });

  it('filters by price range', async () => {
    const res = await search('?minPrice=500&maxPrice=2000');

    expect(names(res)).toEqual(['Summer Rock Festival']);
  });

  it('filters by minimum price only', async () => {
    const res = await search('?minPrice=2000');

    expect(names(res)).toEqual(['Tech Conference']);
  });

  it('combines multiple filters', async () => {
    const res = await search('?category=Music&maxPrice=1000');

    expect(names(res)).toEqual(['Jazz Night']);
  });

  it('returns an empty list when nothing matches', async () => {
    const res = await search('?name=nonexistent');

    expect(res.status).toBe(200);
    expect(res.body.events).toEqual([]);
  });

  it.each([
    ['invalid start date', '?startDate=not-a-date'],
    ['start after end', `?startDate=${futureDate(20).toISOString()}&endDate=${futureDate(10).toISOString()}`],
    ['negative min price', '?minPrice=-1'],
    ['non-numeric max price', '?maxPrice=abc'],
    ['min greater than max', '?minPrice=1000&maxPrice=100'],
  ])('rejects invalid search ranges (%s)', async (_label, query) => {
    const res = await search(query);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
  });
});
