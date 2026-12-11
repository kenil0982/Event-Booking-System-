import { Prisma } from '@prisma/client';
import { toBookingDto } from '../services/bookingMapper';
import { toEventDto } from '../services/eventMapper';

const now = new Date('2030-01-01T10:00:00Z');

const baseEvent = {
  id: 'e1',
  eventCode: 'E1',
  name: 'Show',
  venue: 'Hall',
  category: 'Music',
  dateTime: new Date('2030-01-02T10:00:00Z'),
  ticketPrice: new Prisma.Decimal('499.50'),
  availableSeats: 5,
  imageUrl: null,
  createdAt: now,
  updatedAt: now,
};

describe('toEventDto', () => {
  it('converts decimals to numbers and marks bookable events', () => {
    expect(toEventDto(baseEvent, now)).toMatchObject({
      ticketPrice: 499.5,
      isSoldOut: false,
      hasStarted: false,
      isBookable: true,
    });
  });

  it('marks sold-out events as not bookable', () => {
    expect(toEventDto({ ...baseEvent, availableSeats: 0 }, now)).toMatchObject({
      isSoldOut: true,
      isBookable: false,
    });
  });

  it('treats an event starting exactly now as started', () => {
    expect(toEventDto({ ...baseEvent, dateTime: now }, now)).toMatchObject({
      hasStarted: true,
      isBookable: false,
    });
  });
});

describe('toBookingDto', () => {
  const booking = {
    id: 'b1',
    userId: 'u1',
    eventId: 'e1',
    tickets: 2,
    totalPrice: new Prisma.Decimal('999.00'),
    ticketPriceAtBooking: new Prisma.Decimal('499.50'),
    bookingDate: now,
    status: 'CONFIRMED' as const,
    event: baseEvent,
  };

  it('allows cancelling a confirmed booking for a future event', () => {
    expect(toBookingDto(booking, now)).toMatchObject({ canCancel: true, totalPrice: 999 });
  });

  it('does not allow cancelling a cancelled booking', () => {
    expect(toBookingDto({ ...booking, status: 'CANCELLED' }, now).canCancel).toBe(false);
  });

  it('does not allow cancelling once the event has started', () => {
    expect(toBookingDto({ ...booking, event: { ...baseEvent, dateTime: now } }, now).canCancel).toBe(false);
  });
});
