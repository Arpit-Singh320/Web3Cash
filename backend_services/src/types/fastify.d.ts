import 'fastify';
import type { GlobalRole } from '@prisma/client';

export type AuthUser = {
  userId: string;
  email: string;
  role: GlobalRole;
};

declare module 'fastify' {
  interface FastifyRequest {
    authUser: AuthUser | null;
  }
}
