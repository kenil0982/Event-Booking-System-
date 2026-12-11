import { Router } from 'express';
import { bookingController } from '../controllers/bookingController';
import { eventController } from '../controllers/eventController';
import { authenticate, requireRole } from '../middleware/auth';

export const eventRoutes = Router();

const adminOnly = requireRole('ADMIN');

eventRoutes.use(authenticate);

eventRoutes.get('/', eventController.list);
eventRoutes.get('/search', eventController.search);
eventRoutes.get('/:id', eventController.getById);
eventRoutes.post('/', adminOnly, eventController.create);
eventRoutes.put('/:id', adminOnly, eventController.update);
eventRoutes.delete('/:id', adminOnly, eventController.remove);
eventRoutes.post('/:id/add-seats', adminOnly, eventController.addSeats);
eventRoutes.post('/:id/book', bookingController.book);
