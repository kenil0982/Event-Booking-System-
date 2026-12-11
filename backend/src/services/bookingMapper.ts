import { BookingWithEvent } from '../repositories/bookingRepository';

export interface BookingDto {
  id: string;
  eventId: string;
  tickets: number;
  ticketPriceAtBooking: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookingDate: string;
  canCancel: boolean;
  event: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
  };
}

export function toBookingDto(booking: BookingWithEvent, now: Date = new Date()): BookingDto {
  return {
    id: booking.id,
    eventId: booking.eventId,
    tickets: booking.tickets,
    ticketPriceAtBooking: Number(booking.ticketPriceAtBooking),
    totalPrice: Number(booking.totalPrice),
    status: booking.status,
    bookingDate: booking.bookingDate.toISOString(),
    canCancel: booking.status === 'CONFIRMED' && booking.event.dateTime.getTime() > now.getTime(),
    event: {
      id: booking.event.id,
      eventCode: booking.event.eventCode,
      name: booking.event.name,
      venue: booking.event.venue,
      category: booking.event.category,
      dateTime: booking.event.dateTime.toISOString(),
    },
  };
}
