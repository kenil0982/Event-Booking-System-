import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../app';
import { prisma } from '../config/prisma';
import { auth, resetDatabase } from './helpers';

const app = createApp();

const validUser = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  password: 'Password123',
};

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/auth/register', () => {
  it('registers a new user successfully', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      name: 'Jane Doe',
      email: 'jane@example.com',
      role: 'USER',
    });
    expect(res.body.user.id).toEqual(expect.any(String));
    expect(res.body.user).not.toHaveProperty('passwordHash');
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('stores a bcrypt hash instead of the plain-text password', async () => {
    await request(app).post('/api/auth/register').send(validUser).expect(201);

    const user = await prisma.user.findUniqueOrThrow({ where: { email: validUser.email } });
    expect(user.passwordHash).not.toBe(validUser.password);
    await expect(bcrypt.compare(validUser.password, user.passwordHash)).resolves.toBe(true);
  });

  it('always creates a normal USER account even if a role is supplied', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, role: 'ADMIN' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('USER');
  });

  it('normalises email to lower case', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'Jane@Example.COM' });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('jane@example.com');
  });

  it('rejects a duplicate email', async () => {
    await request(app).post('/api/auth/register').send(validUser).expect(201);

    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'JANE@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already/i);
  });

  it.each([
    ['missing name', { email: 'a@b.com', password: 'Password123' }],
    ['missing email', { name: 'A', password: 'Password123' }],
    ['missing password', { name: 'A', email: 'a@b.com' }],
    ['invalid email', { name: 'A', email: 'not-an-email', password: 'Password123' }],
    ['short password', { name: 'A', email: 'a@b.com', password: 'short' }],
    ['blank name', { name: '   ', email: 'a@b.com', password: 'Password123' }],
  ])('rejects invalid registration data (%s)', async (_label, body) => {
    const res = await request(app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
    expect(res.body.errors).toEqual(expect.any(Array));
    expect(await prisma.user.count()).toBe(0);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(validUser).expect(201);
  });

  it('logs in successfully and returns a JWT access token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: validUser.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ email: validUser.email, role: 'USER' });
    expect(res.body.user).not.toHaveProperty('passwordHash');

    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET as string) as jwt.JwtPayload;
    expect(decoded.sub).toBe(res.body.user.id);
    expect(decoded.role).toBe('USER');
  });

  it('rejects an incorrect password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: 'WrongPassword' });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
    expect(res.body).not.toHaveProperty('token');
  });

  it('rejects an unknown email with the same generic message', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: validUser.password });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  it('rejects missing credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: validUser.email });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me (protected route)', () => {
  it('returns the current user profile with a valid token', async () => {
    await request(app).post('/api/auth/register').send(validUser).expect(201);
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: validUser.password });

    const res = await request(app).get('/api/auth/me').set(auth(login.body.token));

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: validUser.email, name: validUser.name, role: 'USER' });
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  it('rejects a request with a missing authentication token', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Authentication required');
  });

  it('rejects a malformed authorization header', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Token abc');

    expect(res.status).toBe(401);
  });

  it('rejects an invalid token', async () => {
    const res = await request(app).get('/api/auth/me').set(auth('invalid.token.value'));

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid or expired token');
  });

  it('rejects a token signed with a different secret', async () => {
    const forged = jwt.sign({ sub: 'x', role: 'ADMIN' }, 'some-other-secret');

    const res = await request(app).get('/api/auth/me').set(auth(forged));

    expect(res.status).toBe(401);
  });

  it('rejects an expired token', async () => {
    const expired = jwt.sign({ sub: 'x', role: 'USER' }, process.env.JWT_SECRET as string, {
      expiresIn: -10,
    });

    const res = await request(app).get('/api/auth/me').set(auth(expired));

    expect(res.status).toBe(401);
  });

  it('rejects a valid token for a user that no longer exists', async () => {
    const orphan = jwt.sign(
      { sub: '00000000-0000-0000-0000-000000000000', role: 'USER' },
      process.env.JWT_SECRET as string,
    );

    const res = await request(app).get('/api/auth/me').set(auth(orphan));

    expect(res.status).toBe(401);
  });
});
