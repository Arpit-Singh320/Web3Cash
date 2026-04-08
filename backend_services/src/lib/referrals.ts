import { LedgerEntryType, Prisma, PrismaClient, SubscriptionTier } from '@prisma/client';
import { creditUserBalance } from './balances';
import { createNotification } from './notifications';
import { roundMoney } from './money';
import { tierBenefits } from './subscriptions';

const activeTier = async (tx: Prisma.TransactionClient, userId: string): Promise<SubscriptionTier> => {
  const subscription = await tx.subscription.findFirst({
    where: {
      userId,
      status: 'ACTIVE',
      currentPeriodEnd: { gt: new Date() },
    },
    orderBy: { currentPeriodEnd: 'desc' },
  });

  return subscription?.tier ?? 'FREE';
};

export const attachReferralLineage = async (tx: Prisma.TransactionClient, userId: string, referralCode?: string | null) => {
  if (!referralCode) {
    return null;
  }

  const referrer = await tx.user.findUnique({ where: { referralCode } });

  if (!referrer || referrer.id === userId) {
    return null;
  }

  await tx.user.update({
    where: { id: userId },
    data: { referredById: referrer.id },
  });

  await tx.referral.upsert({
    where: {
      referrerId_refereeId_level: {
        referrerId: referrer.id,
        refereeId: userId,
        level: 1,
      },
    },
    update: {},
    create: {
      referrerId: referrer.id,
      refereeId: userId,
      level: 1,
    },
  });

  if (referrer.referredById) {
    await tx.referral.upsert({
      where: {
        referrerId_refereeId_level: {
          referrerId: referrer.referredById,
          refereeId: userId,
          level: 2,
        },
      },
      update: {},
      create: {
        referrerId: referrer.referredById,
        refereeId: userId,
        level: 2,
      },
    });
  }

  return referrer.id;
};

export const rewardReferralChain = async (
  tx: Prisma.TransactionClient,
  params: {
    completedUserId: string;
    grossReward: number;
    completionId: string;
  },
) => {
  const user = await tx.user.findUnique({
    where: { id: params.completedUserId },
    select: {
      id: true,
      referredById: true,
      referredBy: {
        select: {
          id: true,
          referredById: true,
          displayName: true,
          referralCode: true,
        },
      },
      displayName: true,
    },
  });

  if (!user?.referredById || !user.referredBy) {
    return { level1Amount: 0, level2Amount: 0 };
  }

  const l1Tier = await activeTier(tx, user.referredById);
  const l1Amount = roundMoney(params.grossReward * tierBenefits(l1Tier).l1Rate);

  if (l1Amount > 0) {
    await creditUserBalance(tx, {
      userId: user.referredById,
      amount: l1Amount,
      type: LedgerEntryType.REFERRAL_L1,
      referenceType: 'quest_completion',
      referenceId: params.completionId,
      metadata: {
        referredUserId: user.id,
        referralLevel: 1,
      },
    });

    await tx.referral.update({
      where: {
        referrerId_refereeId_level: {
          referrerId: user.referredById,
          refereeId: user.id,
          level: 1,
        },
      },
      data: {
        earnedUsdcTotal: {
          increment: new Prisma.Decimal(l1Amount.toFixed(6)),
        },
      },
    });

    await createNotification(
      tx as unknown as PrismaClient,
      user.referredById,
      'REFERRAL_EARNED',
      'Referral reward earned',
      `You earned ${l1Amount.toFixed(2)} USDC from a level 1 referral completion.`,
      { completionId: params.completionId, amount: l1Amount, level: 1 },
    );
  }

  let level2Amount = 0;

  if (user.referredBy.referredById) {
    const l2Tier = await activeTier(tx, user.referredBy.referredById);
    level2Amount = roundMoney(params.grossReward * tierBenefits(l2Tier).l2Rate);

    if (level2Amount > 0) {
      await creditUserBalance(tx, {
        userId: user.referredBy.referredById,
        amount: level2Amount,
        type: LedgerEntryType.REFERRAL_L2,
        referenceType: 'quest_completion',
        referenceId: params.completionId,
        metadata: {
          referredUserId: user.id,
          referralLevel: 2,
        },
      });

      await tx.referral.update({
        where: {
          referrerId_refereeId_level: {
            referrerId: user.referredBy.referredById,
            refereeId: user.id,
            level: 2,
          },
        },
        data: {
          earnedUsdcTotal: {
            increment: new Prisma.Decimal(level2Amount.toFixed(6)),
          },
        },
      });

      await createNotification(
        tx as unknown as PrismaClient,
        user.referredBy.referredById,
        'REFERRAL_EARNED',
        'Referral reward earned',
        `You earned ${level2Amount.toFixed(2)} USDC from a level 2 referral completion.`,
        { completionId: params.completionId, amount: level2Amount, level: 2 },
      );
    }
  }

  return { level1Amount: l1Amount, level2Amount };
};
