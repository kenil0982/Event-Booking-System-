import { NextFunction, Request, Response } from 'express';
import { requireRole } from '../middleware/auth';
import { AppError } from '../utils/errors';

function run(role: 'USER' | 'ADMIN' | undefined, allowed: Array<'USER' | 'ADMIN'>) {
  const req = { user: role ? { id: 'u1', role } : undefined } as unknown as Request;
  const next = jest.fn() as unknown as NextFunction & jest.Mock;
  requireRole(...allowed)(req, {} as Response, next);
  return next;
}

describe('requireRole middleware', () => {
  it('allows a user with the required role', () => {
    const next = run('ADMIN', ['ADMIN']);
    expect(next).toHaveBeenCalledWith();
  });

  it('rejects unauthorized admin access by a normal user with 403', () => {
    const next = run('USER', ['ADMIN']);
    const err = next.mock.calls[0][0] as AppError;
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(403);
  });

  it('rejects unauthenticated requests with 401', () => {
    const next = run(undefined, ['ADMIN']);
    const err = next.mock.calls[0][0] as AppError;
    expect(err.statusCode).toBe(401);
  });
});
