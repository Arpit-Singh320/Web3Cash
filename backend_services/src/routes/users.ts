import { FastifyPluginAsync } from 'fastify';
import { WalletChain } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/db';
import { parseBody } from '../lib/http';
import { refreshUserSybilScore } from '../lib/users';

const updateProfileSchema = z.object({
  displayName: z.string().min(2).max(120).optional(),
  kycStatus: z.enum(['NOT_REQUIRED', 'PENDING', 'VERIFIED', 'REJECTED']).optional(),
});

const walletSchema = z.object({
  address: z.string().min(4),
  chain: z.nativeEnum(WalletChain),
  isPrimary: z.boolean().default(false),
});

export const userRoutes: FastifyPluginAsync = async (app) => {
  app.get('/users/me', { preHandler: app.authenticate }, async (request) => {
    const userId = request.authUser!.userId;
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: {
        wallets: true,
        balance: true,
      },
    });

    return user;
  });

  app.patch('/users/me', { preHandler: app.authenticate }, async (request) => {
    const userId = request.authUser!.userId;
    const body = parseBody(updateProfileSchema, request.body);

    const user = await prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: userId },
        data: body,
      });
      await refreshUserSybilScore(tx, userId);
      return updated;
    });

    return user;
  });

  app.post('/users/me/wallets', { preHandler: app.authenticate }, async (request, reply) => {
    const userId = request.authUser!.userId;
    const body = parseBody(walletSchema, request.body);

    const existing = await prisma.wallet.findUnique({
      where: {
        address_chain: {
          address: body.address,
          chain: body.chain,
        },
      },
    });

    if (existing) {
      return reply.code(409).send({ message: 'Wallet already exists' });
    }

    const wallet = await prisma.$transaction(async (tx) => {
      if (body.isPrimary) {
        await tx.wallet.updateMany({
          where: { userId },
          data: { isPrimary: false },
        });
      }

      const created = await tx.wallet.create({
        data: {
          userId,
          address: body.address,
          chain: body.chain,
          isPrimary: body.isPrimary,
          verifiedAt: new Date(),
        },
      });

      await refreshUserSybilScore(tx, userId);
      return created;
    });

    return reply.code(201).send({ wallet });
  });

  app.get('/users/me/balance', { preHandler: app.authenticate }, async (request) => {
    const userId = request.authUser!.userId;
    const [balance, ledgerEntries] = await Promise.all([
      prisma.userBalance.findUnique({ where: { userId } }),
      prisma.ledgerEntry.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
    ]);

    return { balance, ledgerEntries };
  });

  app.get('/users/me/notifications', { preHandler: app.authenticate }, async (request) => {
    const notifications = await prisma.notification.findMany({
      where: { userId: request.authUser!.userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return { notifications };
  });

  app.get('/users/me/completions', { preHandler: app.authenticate }, async (request) => {
    const completions = await prisma.questCompletion.findMany({
      where: { userId: request.authUser!.userId },
      include: {
        quest: {
          select: {
            id: true,
            title: true,
            type: true,
            rewardUsdc: true,
          },
        },
        verificationLogs: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });

    return { completions };
  });
};
