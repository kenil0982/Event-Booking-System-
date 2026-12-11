import { z } from 'zod';

export const MAX_TICKETS_PER_BOOKING = 20;

export const createBookingSchema = z.object({
  tickets: z
    .number({ required_error: 'Ticket quantity is required', invalid_type_error: 'Ticket quantity must be a number' })
    .int('Ticket quantity must be a whole number')
    .min(1, 'Ticket quantity must be at least 1')
    .max(MAX_TICKETS_PER_BOOKING, `You can book at most ${MAX_TICKETS_PER_BOOKING} tickets at a time`),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
