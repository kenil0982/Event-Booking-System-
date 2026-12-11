import { Router } from 'express';
import { bookingController } from '../controllers/bookingController';
import { authenticate } from '../middleware/auth';

export const bookingRoutes = Router();

bookingRoutes.use(authenticate);

bookingRoutes.get('/me', bookingController.myBookings);
bookingRoutes.post('/:id/cancel', bookingController.cancel);
