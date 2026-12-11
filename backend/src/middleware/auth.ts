import { NextFunction, Request, Response } from 'express';
import { Role } from '@prisma/client';
import { userRepository } from '../repositories/userRepository';
import { authService } from '../services/authService';
import { forbidden, unauthorized } from '../utils/errors';

export interface AuthUser {
  id: string;
  role: Role;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(unauthorized());
  }

  try {
    const payload = authService.verifyToken(header.slice('Bearer '.length).trim());
    const user = await userRepository.findById(payload.sub);
    if (!user) {
      return next(unauthorized('Invalid or expired token'));
    }
    req.user = { id: user.id, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(unauthorized());
    }
    if (!roles.includes(req.user.role)) {
      return next(forbidden());
    }
    next();
  };
}

export function currentUser(req: Request): AuthUser {
  if (!req.user) {
    throw unauthorized();
  }
  return req.user;
}
