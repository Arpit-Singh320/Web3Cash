import { Prisma, PrismaClient, SubscriptionTier } from '@prisma/client';
import { computeSybilScore } from './sybil';

export const getActiveSubscriptionTier = async (
  prisma: PrismaClient | Prisma.TransactionClient,
  userId: string,
): Promise<SubscriptionTier> => {
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId,
      status: 'ACTIVE',
      currentPeriodEnd: { gt: new Date() },
    },
    orderBy: { currentPeriodEnd: 'desc' },
  });

  return subscription?.tier ?? 'FREE';
};

export const refreshUserSybilScore = async (
  tx: Prisma.TransactionClient,
  userId: string,
) => {
  const [user, walletCount, successfulCompletions, rejectedCompletions, completedWithdrawals] = await Promise.all([
    tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        createdAt: true,
        emailVerifiedAt: true,
        kycStatus: true,
      },
    }),
    tx.wallet.count({ where: { userId } }),
    tx.questCompletion.count({ where: { userId, status: 'VERIFIED' } }),
    tx.questCompletion.count({ where: { userId, status: { in: ['REJECTED', 'FRAUD'] } } }),
    tx.withdrawalRequest.count({ where: { userId, status: 'COMPLETED' } }),
  ]);

  const { score, tier } = computeSybilScore(user, {
    walletCount,
    successfulCompletions,
    rejectedCompletions,
    completedWithdrawals,
  });

  return tx.user.update({
    where: { id: userId },
    data: {
      sybilScore: score,
      sybilTier: tier,
    },
  });
};
