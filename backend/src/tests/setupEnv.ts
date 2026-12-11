import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env.test'), quiet: true });

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET ??= 'test-only-secret';
process.env.DATABASE_URL ??=
  'postgresql://postgres:postgres@localhost:5432/event_booking_test?schema=public';
