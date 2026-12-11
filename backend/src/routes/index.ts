import { Router } from 'express';
import { authRoutes } from './authRoutes';
import { eventRoutes } from './eventRoutes';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

apiRouter.use('/auth', authRoutes);
apiRouter.use('/events', eventRoutes);
