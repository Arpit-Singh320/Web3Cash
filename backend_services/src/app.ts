import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { ZodError } from 'zod';
import { authPlugin } from './plugins/auth';
import { healthRoutes } from './routes/health';
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/users';
import { referralRoutes } from './routes/referrals';
import { projectRoutes } from './routes/projects';
import { questRoutes } from './routes/quests';
import { subscriptionRoutes } from './routes/subscriptions';
import { withdrawalRoutes } from './routes/withdrawals';
import { adminRoutes } from './routes/admin';

export const buildApp = async () => {
  const app = Fastify({ logger: true });

  await app.register(cors, { origin: true });
  await app.register(rateLimit, { max: 100, timeWindow: '1 minute' });
  await app.register(authPlugin);

  await app.register(healthRoutes, { prefix: '/api' });
  await app.register(authRoutes, { prefix: '/api' });
  await app.register(userRoutes, { prefix: '/api' });
  await app.register(referralRoutes, { prefix: '/api' });
  await app.register(projectRoutes, { prefix: '/api' });
  await app.register(questRoutes, { prefix: '/api' });
  await app.register(subscriptionRoutes, { prefix: '/api' });
  await app.register(withdrawalRoutes, { prefix: '/api' });
  await app.register(adminRoutes, { prefix: '/api' });

  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);

    if (error instanceof ZodError) {
      return reply.code(400).send({
        message: 'Validation failed',
        issues: error.issues,
      });
    }

    if (error instanceof Error) {
      if (error.message === 'Insufficient balance') {
        return reply.code(400).send({ message: error.message });
      }

      if (error.message.includes('not found')) {
        return reply.code(404).send({ message: error.message });
      }

      if (error.message.includes('denied')) {
        return reply.code(403).send({ message: error.message });
      }
    }

    return reply.code(500).send({ message: 'Internal server error' });
  });

  return app;
};
