import { Event, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

export const eventRepository = {
  findById(id: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { id } });
  },

  findByCode(eventCode: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { eventCode } });
  },

  findMany(where: Prisma.EventWhereInput): Promise<Event[]> {
    return prisma.event.findMany({ where, orderBy: [{ dateTime: 'asc' }, { name: 'asc' }] });
  },

  create(data: Prisma.EventCreateInput): Promise<Event> {
    return prisma.event.create({ data });
  },

  update(id: string, data: Prisma.EventUpdateInput): Promise<Event> {
    return prisma.event.update({ where: { id }, data });
  },

  delete(id: string): Promise<Event> {
    return prisma.event.delete({ where: { id } });
  },

  countBookings(eventId: string): Promise<number> {
    return prisma.booking.count({ where: { eventId } });
  },

  incrementSeats(id: string, seats: number): Promise<Event> {
    return prisma.event.update({ where: { id }, data: { availableSeats: { increment: seats } } });
  },
};
