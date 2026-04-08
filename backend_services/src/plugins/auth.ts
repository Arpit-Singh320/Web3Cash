import fp from 'fastify-plugin';
import fastifyJwt from '@fastify/jwt';
import { GlobalRole } from '@prisma/client';
import { env } from '../config/env';

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: {
      userId: string;
      email: string;
      role: GlobalRole;
    };
    user: {
      userId: string;
      email: string;
      role: GlobalRole;
    };
  }
}

export const authPlugin = fp(async (app) => {
  await app.register(fastifyJwt, {
    secret: env.JWT_SECRET,
  });

  app.decorateRequest('authUser', null);

  app.decorate('authenticate', async (request: any, reply: any) => {
    try {
      await request.jwtVerify();
      request.authUser = request.user;
    } catch {
      reply.code(401).send({ message: 'Unauthorized' });
    }
  });

  app.decorate('authorize', (roles: GlobalRole[]) => {
    return async (request: any, reply: any) => {
      await app.authenticate(request, reply);

      if (!request.authUser) {
        return;
      }

      if (!roles.includes(request.authUser.role)) {
        reply.code(403).send({ message: 'Forbidden' });
      }
    };
  });
});

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: unknown, reply: unknown) => Promise<void>;
    authorize: (roles: GlobalRole[]) => (request: unknown, reply: unknown) => Promise<void>;
  }
}
