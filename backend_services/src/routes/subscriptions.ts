import { FastifyPluginAsync } from 'fastify';
import { SubscriptionTier } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/db';
import { parseBody } from '../lib/http';
import { tierPrice } from '../lib/subscriptions';

const subscribeSchema = z.object({
  tier: z.enum(['STARTER', 'PRO', 'ELITE']),
});

export const subscriptionRoutes: FastifyPluginAsync = async (app) => {
  app.get('/subscriptions/me', { preHandler: app.authenticate }, async (request) => {
    const userId = request.authUser!.userId;
    const subscription = await prisma.subscription.findFirst({
      where: {
        userId,
        status: 'ACTIVE',
        currentPeriodEnd: { gt: new Date() },
      },
      orderBy: { currentPeriodEnd: 'desc' },
    });

    return {
      tier: subscription?.tier ?? SubscriptionTier.FREE,
      subscription,
    };
  });

  app.post('/subscriptions/subscribe', { preHandler: app.authenticate }, async (request, reply) => {
    const userId = request.authUser!.userId;
    const body = parseBody(subscribeSchema, request.body);

    const subscription = await prisma.$transaction(async (tx) => {
      await tx.subscription.updateMany({
        where: {
          userId,
          status: 'ACTIVE',
        },
        data: {
          status: 'CANCELED',
          canceledAt: new Date(),
        },
      });

      return tx.subscription.create({
        data: {
          userId,
          tier: body.tier,
          monthlyFeeUsdc: tierPrice(body.tier).toFixed(6),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
    });

    return reply.code(201).send({ subscription });
  });

  app.post('/subscriptions/cancel', { preHandler: app.authenticate }, async (request) => {
    const userId = request.authUser!.userId;
    const current = await prisma.subscription.findFirst({
      where: {
        userId,
        status: 'ACTIVE',
        currentPeriodEnd: { gt: new Date() },
      },
      orderBy: { currentPeriodEnd: 'desc' },
    });

    if (!current) {
      return { canceled: false, message: 'No active subscription' };
    }

    await prisma.subscription.update({
      where: { id: current.id },
      data: {
        status: 'CANCELED',
        canceledAt: new Date(),
      },
    });

    return { canceled: true };
  });
};
