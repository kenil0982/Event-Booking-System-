import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

export const bookingWithEvent = { event: true } satisfies Prisma.BookingInclude;

export type BookingWithEvent = Prisma.BookingGetPayload<{ include: typeof bookingWithEvent }>;

export interface LockedEventRow {
  id: string;
  ticket_price: Prisma.Decimal;
  available_seats: number;
  date_time: Date;
}

export const TRANSACTION_OPTIONS = { maxWait: 10_000, timeout: 15_000 };

export const bookingRepository = {
  findByUser(userId: string): Promise<BookingWithEvent[]> {
    return prisma.booking.findMany({
      where: { userId },
      include: bookingWithEvent,
      orderBy: { bookingDate: 'desc' },
    });
  },

  /** Locks the event row for the duration of the transaction (SELECT ... FOR UPDATE). */
  async lockEvent(tx: Prisma.TransactionClient, eventId: string): Promise<LockedEventRow | null> {
    const rows = await tx.$queryRaw<LockedEventRow[]>`
      SELECT id, ticket_price, available_seats, date_time
      FROM events
      WHERE id = ${eventId}::uuid
      FOR UPDATE`;
    return rows[0] ?? null;
  },
};
