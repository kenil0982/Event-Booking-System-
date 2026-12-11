import { Prisma } from '@prisma/client';
import { eventRepository } from '../repositories/eventRepository';
import { conflict, notFound } from '../utils/errors';
import { CreateEventInput, SearchEventsInput, UpdateEventInput, uuidSchema } from '../validators/eventValidators';
import { EventDto, toEventDto } from './eventMapper';

const DUPLICATE_CODE_MESSAGE = 'An event with this event code already exists';

function isUniqueViolation(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002';
}

async function getExisting(id: string) {
  if (!uuidSchema.safeParse(id).success) {
    throw notFound('Event not found');
  }
  const event = await eventRepository.findById(id);
  if (!event) {
    throw notFound('Event not found');
  }
  return event;
}

export const eventService = {
  async create(input: CreateEventInput): Promise<EventDto> {
    if (await eventRepository.findByCode(input.eventCode)) {
      throw conflict(DUPLICATE_CODE_MESSAGE);
    }
    try {
      const event = await eventRepository.create({ ...input, imageUrl: input.imageUrl ?? null });
      return toEventDto(event);
    } catch (err) {
      if (isUniqueViolation(err)) throw conflict(DUPLICATE_CODE_MESSAGE);
      throw err;
    }
  },

  async update(id: string, input: UpdateEventInput): Promise<EventDto> {
    await getExisting(id);
    if (input.eventCode) {
      const sameCode = await eventRepository.findByCode(input.eventCode);
      if (sameCode && sameCode.id !== id) {
        throw conflict(DUPLICATE_CODE_MESSAGE);
      }
    }
    try {
      const event = await eventRepository.update(id, input);
      return toEventDto(event);
    } catch (err) {
      if (isUniqueViolation(err)) throw conflict(DUPLICATE_CODE_MESSAGE);
      throw err;
    }
  },

  async remove(id: string): Promise<void> {
    await getExisting(id);
    if ((await eventRepository.countBookings(id)) > 0) {
      throw conflict('This event has booking history and cannot be deleted');
    }
    try {
      await eventRepository.delete(id);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') {
        throw conflict('This event has booking history and cannot be deleted');
      }
      throw err;
    }
  },

  async addSeats(id: string, seats: number): Promise<EventDto> {
    await getExisting(id);
    return toEventDto(await eventRepository.incrementSeats(id, seats));
  },

  async getById(id: string): Promise<EventDto> {
    return toEventDto(await getExisting(id));
  },

  async listUpcoming(includePast = false): Promise<EventDto[]> {
    const now = new Date();
    const events = await eventRepository.findMany(includePast ? {} : { dateTime: { gt: now } });
    return events.map((e) => toEventDto(e, now));
  },

  async search(query: SearchEventsInput): Promise<EventDto[]> {
    const now = new Date();
    const startDate = query.startDate && query.startDate > now ? query.startDate : now;
    const where: Prisma.EventWhereInput = {
      dateTime: { gt: startDate, ...(query.endDate ? { lte: query.endDate } : {}) },
      ...(query.name ? { name: { contains: query.name, mode: 'insensitive' } } : {}),
      ...(query.venue ? { venue: { contains: query.venue, mode: 'insensitive' } } : {}),
      ...(query.category ? { category: { equals: query.category, mode: 'insensitive' } } : {}),
      ...(query.minPrice !== undefined || query.maxPrice !== undefined
        ? {
            ticketPrice: {
              ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
              ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
            },
          }
        : {}),
    };
    const events = await eventRepository.findMany(where);
    return events.map((e) => toEventDto(e, now));
  },
};
