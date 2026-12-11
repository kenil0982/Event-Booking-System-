import express from 'express';
import request from 'supertest';
import { createApp } from '../app';
import { errorHandler } from '../middleware/errorHandler';
import { AppError } from '../utils/errors';

describe('error handling', () => {
  it('returns 400 for a malformed JSON body', async () => {
    const res = await request(createApp())
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Malformed JSON body');
  });

  it('hides internal error details behind a generic 500', async () => {
    const app = express();
    app.get('/boom', () => {
      throw new Error('database password leaked');
    });
    app.use(errorHandler);

    const res = await request(app).get('/boom');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ message: 'Internal server error' });
  });

  it('serialises AppError status, message and details', async () => {
    const app = express();
    app.get('/teapot', () => {
      throw new AppError(418, 'I am a teapot', [{ field: 'x' }]);
    });
    app.use(errorHandler);

    const res = await request(app).get('/teapot');

    expect(res.status).toBe(418);
    expect(res.body).toEqual({ message: 'I am a teapot', errors: [{ field: 'x' }] });
  });
});
