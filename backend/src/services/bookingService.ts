import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import {
  bookingRepository,
  bookingWithEvent,
  TRANSACTION_OPTIONS,
} from '../repositories/bookingRepository';
import { badRequest, conflict, forbidden, notFound } from '../utils/errors';
import { uuidSchema } from '../validators/eventValidators';
import { BookingDto, toBookingDto } from './bookingMapper';

export const bookingService = {
  /**
   * Books tickets inside a transaction that row-locks the event, so concurrent
   * requests are serialised and can never oversell seats. Any thrown error
   * rolls back the whole transaction, leaving availability untouched.
   */
  async bookTickets(userId: string, eventId: string, tickets: number): Promise<BookingDto> {
    if (!uuidSchema.safeParse(eventId).success) {
      throw notFound('Event not found');
    }

    return prisma.$transaction(async (tx) => {
      const event = await bookingRepository.lockEvent(tx, eventId);
      if (!event) {
        throw notFound('Event not found');
      }
      if (event.date_time.getTime() <= Date.now()) {
        throw badRequest('This event has already started and can no longer be booked');
      }
      if (event.available_seats <= 0) {
        throw conflict('This event is sold out');
      }
      if (tickets > event.available_seats) {
        throw conflict(
          `Only ${event.available_seats} seat${event.available_seats === 1 ? ' is' : 's are'} available`,
        );
      }

      const ticketPrice = new Prisma.Decimal(event.ticket_price);
      await tx.event.update({
        where: { id: eventId },
        data: { availableSeats: { decrement: tickets } },
      });
      const booking = await tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          ticketPriceAtBooking: ticketPrice,
          totalPrice: ticketPrice.mul(tickets),
        },
        include: bookingWithEvent,
      });
      return toBookingDto(booking);
    }, TRANSACTION_OPTIONS);
  },

  /**
   * Cancels a booking owned by the user before the event starts, returning the
   * tickets to the event. Runs in a transaction with the booking row locked so a
   * booking can only ever be cancelled (and its seats restored) once.
   */
  async cancelBooking(userId: string, bookingId: string): Promise<BookingDto> {
    if (!uuidSchema.safeParse(bookingId).success) {
      throw notFound('Booking not found');
    }

    return prisma.$transaction(async (tx) => {
      const booking = await bookingRepository.lockBooking(tx, bookingId);
      if (!booking) {
        throw notFound('Booking not found');
      }
      if (booking.user_id !== userId) {
        throw forbidden('You can only cancel your own bookings');
      }
      if (booking.status === 'CANCELLED') {
        throw conflict('This booking is already cancelled');
      }
      const event = await tx.event.findUniqueOrThrow({ where: { id: booking.event_id } });
      if (event.dateTime.getTime() <= Date.now()) {
        throw badRequest('Bookings cannot be cancelled after the event has started');
      }

      await tx.event.update({
        where: { id: booking.event_id },
        data: { availableSeats: { increment: booking.tickets } },
      });
      const updated = await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'CANCELLED' },
        include: bookingWithEvent,
      });
      return toBookingDto(updated);
    }, TRANSACTION_OPTIONS);
  },

  async listForUser(userId: string): Promise<BookingDto[]> {
    const now = new Date();
    const bookings = await bookingRepository.findByUser(userId);
    return bookings.map((b) => toBookingDto(b, now));
  },
};
