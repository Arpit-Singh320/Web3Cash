import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/db';
import { parseBody } from '../lib/http';
import { lockWithdrawalAmount } from '../lib/balances';
import { createNotification } from '../lib/notifications';

const createWithdrawalSchema = z.object({
  amountUsdc: z.coerce.number().positive(),
  destinationAddress: z.string().min(4),
});

export const withdrawalRoutes: FastifyPluginAsync = async (app) => {
  app.get('/withdrawals/me', { preHandler: app.authenticate }, async (request) => {
    const items = await prisma.withdrawalRequest.findMany({
      where: { userId: request.authUser!.userId },
      orderBy: { createdAt: 'desc' },
    });

    return { withdrawals: items };
  });

  app.post('/withdrawals', { preHandler: app.authenticate }, async (request, reply) => {
    const userId = request.authUser!.userId;
    const body = parseBody(createWithdrawalSchema, request.body);

    if (body.amountUsdc < 5) {
      return reply.code(400).send({ message: 'Minimum withdrawal is 5 USDC' });
    }

    if (body.amountUsdc > 10000) {
      return reply.code(400).send({ message: 'Maximum single withdrawal is 10000 USDC' });
    }

    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const requiresKyc = body.amountUsdc > 500;

    if (requiresKyc && user.kycStatus !== 'VERIFIED') {
      return reply.code(400).send({ message: 'KYC verification required for withdrawals above 500 USDC' });
    }

    const withdrawal = await prisma.$transaction(async (tx) => {
      const ledger = await lockWithdrawalAmount(tx, {
        userId,
        amount: body.amountUsdc,
        destinationAddress: body.destinationAddress,
      });

      const created = await tx.withdrawalRequest.create({
        data: {
          userId,
          amountUsdc: body.amountUsdc.toFixed(6),
          destinationAddress: body.destinationAddress,
          ledgerEntryId: ledger.id,
          requiresKyc,
        },
      });

      await createNotification(
        tx,
        userId,
        'WITHDRAWAL_REQUESTED',
        'Withdrawal requested',
        `Your withdrawal request for ${body.amountUsdc.toFixed(2)} USDC has been submitted.`,
        { withdrawalId: created.id },
      );

      return created;
    });

    return reply.code(201).send({ withdrawal });
  });
};
