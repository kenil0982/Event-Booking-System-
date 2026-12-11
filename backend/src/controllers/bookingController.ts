import { Request, Response } from 'express';
import { currentUser } from '../middleware/auth';
import { bookingService } from '../services/bookingService';
import { createBookingSchema } from '../validators/bookingValidators';
import { parseOrThrow } from '../validators/validate';

export const bookingController = {
  async book(req: Request, res: Response): Promise<void> {
    const { tickets } = parseOrThrow(createBookingSchema, req.body);
    const booking = await bookingService.bookTickets(currentUser(req).id, String(req.params.id), tickets);
    res.status(201).json({ message: 'Booking confirmed', booking });
  },

  async myBookings(req: Request, res: Response): Promise<void> {
    const bookings = await bookingService.listForUser(currentUser(req).id);
    res.json({ bookings });
  },

  async cancel(req: Request, res: Response): Promise<void> {
    const booking = await bookingService.cancelBooking(currentUser(req).id, String(req.params.id));
    res.json({ message: 'Booking cancelled', booking });
  },
};
