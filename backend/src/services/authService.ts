import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import { Prisma, Role, User } from '@prisma/client';
import { env } from '../config/env';
import { userRepository } from '../repositories/userRepository';
import { conflict, unauthorized } from '../utils/errors';
import { LoginInput, RegisterInput } from '../validators/authValidators';

const SALT_ROUNDS = process.env.NODE_ENV === 'test' ? 4 : 12;

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: Date;
}

export interface TokenPayload {
  sub: string;
  role: Role;
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function signToken(user: User): string {
  const payload: TokenPayload = { sub: user.id, role: user.role };
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
}

export const authService = {
  async register(input: RegisterInput): Promise<PublicUser> {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw conflict('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    try {
      const user = await userRepository.create({
        name: input.name,
        email: input.email,
        passwordHash,
        role: Role.USER,
      });
      return toPublicUser(user);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw conflict('An account with this email already exists');
      }
      throw err;
    }
  },

  async login(input: LoginInput): Promise<{ token: string; user: PublicUser }> {
    const user = await userRepository.findByEmail(input.email);
    const valid = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
    if (!user || !valid) {
      throw unauthorized('Invalid email or password');
    }
    return { token: signToken(user), user: toPublicUser(user) };
  },

  verifyToken(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
      if (typeof decoded.sub !== 'string' || !decoded.role) {
        throw new Error('Malformed token payload');
      }
      return { sub: decoded.sub, role: decoded.role as Role };
    } catch {
      throw unauthorized('Invalid or expired token');
    }
  },

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw unauthorized('Invalid or expired token');
    }
    return toPublicUser(user);
  },
};
