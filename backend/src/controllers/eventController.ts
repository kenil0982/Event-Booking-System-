import { Request, Response } from 'express';
import { currentUser } from '../middleware/auth';
import { eventService } from '../services/eventService';
import {
  addSeatsSchema,
  createEventSchema,
  searchEventsSchema,
  updateEventSchema,
} from '../validators/eventValidators';
import { parseOrThrow } from '../validators/validate';

const idParam = (req: Request): string => String(req.params.id);

export const eventController = {
  async create(req: Request, res: Response): Promise<void> {
    const input = parseOrThrow(createEventSchema, req.body);
    const event = await eventService.create(input);
    res.status(201).json({ message: 'Event created', event });
  },

  async list(req: Request, res: Response): Promise<void> {
    const includePast = req.query.includePast === 'true' && currentUser(req).role === 'ADMIN';
    const events = await eventService.listUpcoming(includePast);
    res.json({ events });
  },

  async search(req: Request, res: Response): Promise<void> {
    const query = parseOrThrow(searchEventsSchema, req.query);
    const events = await eventService.search(query);
    res.json({ events });
  },

  async getById(req: Request, res: Response): Promise<void> {
    const event = await eventService.getById(idParam(req));
    res.json({ event });
  },

  async update(req: Request, res: Response): Promise<void> {
    const input = parseOrThrow(updateEventSchema, req.body);
    const event = await eventService.update(idParam(req), input);
    res.json({ message: 'Event updated', event });
  },

  async remove(req: Request, res: Response): Promise<void> {
    await eventService.remove(idParam(req));
    res.json({ message: 'Event deleted' });
  },

  async addSeats(req: Request, res: Response): Promise<void> {
    const { seats } = parseOrThrow(addSeatsSchema, req.body);
    const event = await eventService.addSeats(idParam(req), seats);
    res.json({ message: `${seats} seats added`, event });
  },
};
