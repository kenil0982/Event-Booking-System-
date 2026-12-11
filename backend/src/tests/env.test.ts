import { env } from '../config/env';

describe('env config', () => {
  const original = { ...process.env };
  afterEach(() => {
    process.env = { ...original };
  });

  it('throws a clear error when JWT_SECRET is missing', () => {
    delete process.env.JWT_SECRET;
    expect(() => env.jwtSecret).toThrow('Missing required environment variable: JWT_SECRET');
  });

  it('parses a comma separated CORS origin list', () => {
    process.env.CORS_ORIGIN = 'http://a.com, http://b.com';
    expect(env.corsOrigin).toEqual(['http://a.com', 'http://b.com']);
  });

  it('falls back to sensible defaults', () => {
    delete process.env.PORT;
    delete process.env.JWT_EXPIRES_IN;
    delete process.env.CORS_ORIGIN;
    expect(env.port).toBe(4000);
    expect(env.jwtExpiresIn).toBe('1d');
    expect(env.corsOrigin).toEqual(['http://localhost:5173']);
  });
});
