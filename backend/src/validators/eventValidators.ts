import { z } from 'zod';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const requiredText = (label: string, max: number) =>
  z
    .string({ required_error: `${label} is required`, invalid_type_error: `${label} must be text` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

const futureDateTime = z
  .string({ required_error: 'Date and time is required' })
  .refine((v) => !Number.isNaN(Date.parse(v)), 'Date and time must be a valid date')
  .transform((v) => new Date(v))
  .refine((d) => d.getTime() > Date.now(), 'Date and time must be in the future');

const ticketPrice = z
  .number({ required_error: 'Ticket price is required', invalid_type_error: 'Ticket price must be a number' })
  .nonnegative('Ticket price cannot be negative')
  .max(99999999, 'Ticket price is too large')
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, {
    message: 'Ticket price can have at most two decimal places',
  });

const availableSeats = z
  .number({ required_error: 'Available seats is required', invalid_type_error: 'Available seats must be a number' })
  .int('Available seats must be a whole number')
  .nonnegative('Available seats cannot be negative');

const imageUrl = z.string().trim().url('Image URL must be a valid URL').max(500).nullable().optional();

export const createEventSchema = z.object({
  eventCode: requiredText('Event code', 50),
  name: requiredText('Event name', 200),
  venue: requiredText('Venue', 200),
  category: requiredText('Category', 100),
  dateTime: futureDateTime,
  ticketPrice,
  availableSeats,
  imageUrl,
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'At least one field must be provided',
  });

export const addSeatsSchema = z.object({
  seats: z
    .number({ required_error: 'Seats is required', invalid_type_error: 'Seats must be a number' })
    .int('Seats must be a whole number')
    .positive('Seats must be at least 1'),
});

const optionalText = z.string().trim().max(200).optional().transform((v) => (v ? v : undefined));

const optionalDate = (endOfDay: boolean) =>
  z
    .string()
    .optional()
    .refine((v) => v === undefined || v === '' || !Number.isNaN(Date.parse(v)), 'Must be a valid date')
    .transform((v) => {
      if (!v) return undefined;
      const date = new Date(v);
      if (endOfDay && DATE_ONLY.test(v)) {
        date.setUTCHours(23, 59, 59, 999);
      }
      return date;
    });

const optionalPrice = z
  .string()
  .optional()
  .refine((v) => v === undefined || v === '' || !Number.isNaN(Number(v)), 'Must be a number')
  .transform((v) => (v === undefined || v === '' ? undefined : Number(v)))
  .refine((v) => v === undefined || v >= 0, 'Price cannot be negative');

export const searchEventsSchema = z
  .object({
    name: optionalText,
    venue: optionalText,
    category: optionalText,
    startDate: optionalDate(false),
    endDate: optionalDate(true),
    minPrice: optionalPrice,
    maxPrice: optionalPrice,
  })
  .superRefine((q, ctx) => {
    if (q.startDate && q.endDate && q.startDate > q.endDate) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['endDate'], message: 'End date must be after start date' });
    }
    if (q.minPrice !== undefined && q.maxPrice !== undefined && q.minPrice > q.maxPrice) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['maxPrice'],
        message: 'Maximum price must be greater than or equal to minimum price',
      });
    }
  });

export const uuidSchema = z.string().uuid();

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type SearchEventsInput = z.infer<typeof searchEventsSchema>;
