import bcrypt from 'bcrypt';
import request from 'supertest';
import { Express } from 'express';
import { prisma } from '../config/prisma';

export async function resetDatabase(): Promise<void> {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

let userCounter = 0;

export async function registerAndLogin(
  app: Express,
  overrides: Partial<{ name: string; email: string; password: string }> = {},
): Promise<{ token: string; userId: string; email: string }> {
  userCounter += 1;
  const payload = {
    name: overrides.name ?? `User ${userCounter}`,
    email: overrides.email ?? `user${userCounter}_${Date.now()}@test.com`,
    password: overrides.password ?? 'Password123',
  };
  await request(app).post('/api/auth/register').send(payload).expect(201);
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: payload.email, password: payload.password })
    .expect(200);
  return { token: res.body.token, userId: res.body.user.id, email: payload.email };
}

export async function createAdminAndLogin(app: Express): Promise<{ token: string; userId: string }> {
  userCounter += 1;
  const email = `admin${userCounter}_${Date.now()}@test.com`;
  const password = 'AdminPass123';
  await prisma.user.create({
    data: {
      name: 'Admin',
      email,
      passwordHash: await bcrypt.hash(password, 4),
      role: 'ADMIN',
    },
  });
  const res = await request(app).post('/api/auth/login').send({ email, password }).expect(200);
  return { token: res.body.token, userId: res.body.user.id };
}

let eventCounter = 0;

export function futureDate(daysAhead = 10): Date {
  return new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
}

export function pastDate(daysAgo = 1): Date {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
}

export async function createEventInDb(
  overrides: Partial<{
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: Date;
    ticketPrice: number;
    availableSeats: number;
  }> = {},
) {
  eventCounter += 1;
  return prisma.event.create({
    data: {
      eventCode: overrides.eventCode ?? `EVT-${eventCounter}-${Date.now()}`,
      name: overrides.name ?? `Event ${eventCounter}`,
      venue: overrides.venue ?? 'Main Hall',
      category: overrides.category ?? 'Music',
      dateTime: overrides.dateTime ?? futureDate(),
      ticketPrice: overrides.ticketPrice ?? 500,
      availableSeats: overrides.availableSeats ?? 100,
    },
  });
}

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
