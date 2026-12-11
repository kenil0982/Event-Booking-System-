import { Request, Response } from 'express';
import { currentUser } from '../middleware/auth';
import { authService } from '../services/authService';
import { loginSchema, registerSchema } from '../validators/authValidators';
import { parseOrThrow } from '../validators/validate';

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    const input = parseOrThrow(registerSchema, req.body);
    const user = await authService.register(input);
    res.status(201).json({ message: 'Registration successful', user });
  },

  async login(req: Request, res: Response): Promise<void> {
    const input = parseOrThrow(loginSchema, req.body);
    const result = await authService.login(input);
    res.json({ message: 'Login successful', ...result });
  },

  async me(req: Request, res: Response): Promise<void> {
    const user = await authService.getProfile(currentUser(req).id);
    res.json({ user });
  },
};
