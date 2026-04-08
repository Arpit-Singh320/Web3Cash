import { ZodSchema } from 'zod';

export const parseBody = <T>(schema: ZodSchema<T>, payload: unknown): T => schema.parse(payload);

export const notFound = (entity: string): never => {
  throw new Error(`${entity} not found`);
};
