import { z, ZodTypeAny } from 'zod';
import { badRequest } from '../utils/errors';

export function parseOrThrow<S extends ZodTypeAny>(schema: S, data: unknown): z.output<S> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || undefined,
      message: issue.message,
    }));
    throw badRequest('Validation failed', errors);
  }
  return result.data;
}
