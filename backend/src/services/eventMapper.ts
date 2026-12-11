import { Event } from '@prisma/client';

export interface EventDto {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  availableSeats: number;
  imageUrl: string | null;
  isSoldOut: boolean;
  hasStarted: boolean;
  isBookable: boolean;
  createdAt: string;
  updatedAt: string;
}

export function toEventDto(event: Event, now: Date = new Date()): EventDto {
  const isSoldOut = event.availableSeats <= 0;
  const hasStarted = event.dateTime.getTime() <= now.getTime();
  return {
    id: event.id,
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: event.dateTime.toISOString(),
    ticketPrice: Number(event.ticketPrice),
    availableSeats: event.availableSeats,
    imageUrl: event.imageUrl,
    isSoldOut,
    hasStarted,
    isBookable: !isSoldOut && !hasStarted,
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  };
}
