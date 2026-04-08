import { FastifyPluginAsync } from 'fastify';
import { prisma } from '../lib/db';

export const referralRoutes: FastifyPluginAsync = async (app) => {
  app.get('/referrals/me', { preHandler: app.authenticate }, async (request) => {
    const userId = request.authUser!.userId;
    const [user, outgoing, incoming] = await Promise.all([
      prisma.user.findUniqueOrThrow({
        where: { id: userId },
        select: {
          id: true,
          referralCode: true,
          referredById: true,
        },
      }),
      prisma.referral.findMany({
        where: { referrerId: userId },
        include: {
          referee: {
            select: {
              id: true,
              email: true,
              displayName: true,
            },
          },
        },
        orderBy: [{ level: 'asc' }, { createdAt: 'desc' }],
      }),
      prisma.referral.findMany({
        where: { refereeId: userId },
        include: {
          referrer: {
            select: {
              id: true,
              email: true,
              displayName: true,
            },
          },
        },
      }),
    ]);

    return {
      referralCode: user.referralCode,
      referredById: user.referredById,
      outgoing,
      incoming,
    };
  });
};
