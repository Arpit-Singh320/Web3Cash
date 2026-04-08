import { CompletionStatus, LedgerEntryType, Prisma, PrismaClient, QuestType, SubscriptionTier } from '@prisma/client';
import { creditUserBalance } from './balances';
import { createNotification } from './notifications';
import { rewardReferralChain } from './referrals';
import { decimalToNumber, roundMoney } from './money';
import { tierBenefits } from './subscriptions';

const activeUserTier = async (tx: Prisma.TransactionClient, userId: string): Promise<SubscriptionTier> => {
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

const validateEvidence = (questType: QuestType, requirements: Record<string, unknown>, evidence: Record<string, unknown>) => {
  switch (questType) {
    case 'INSTALL_DAPP':
      return Boolean(evidence.installId || evidence.sessionId || evidence.appPackage);
    case 'TWITTER_FOLLOW':
      return Boolean(evidence.handle) && evidence.followed === true;
    case 'WALLET_CONNECT':
      return Boolean(evidence.walletAddress || evidence.connectionId);
    case 'DEPOSIT': {
      const minAmount = Number(requirements.minAmount ?? 0);
      return Boolean(evidence.reference) && Number(evidence.amount ?? 0) >= minAmount;
    }
    case 'VIDEO_WATCH': {
      const minimumWatchPercentage = Number(requirements.minimumWatchPercentage ?? 80);
      return Number(evidence.watchPercentage ?? 0) >= minimumWatchPercentage;
    }
    case 'SITE_VISIT':
      return Boolean(evidence.url || evidence.page) && Boolean(evidence.signature || evidence.visitId);
    case 'CUSTOM':
      return Boolean(evidence.reference || evidence.payload || evidence.note);
    default:
      return false;
  }
};

const shouldManualReview = (questType: QuestType, evidence: Record<string, unknown>, recentSubmissionCount: number) => {
  if (recentSubmissionCount >= 5) {
    return true;
  }

  if (questType === 'CUSTOM') {
    return true;
  }

  if (questType === 'DEPOSIT' && Number(evidence.amount ?? 0) >= 100) {
    return true;
  }

  return false;
};

const finalizeVerification = async (
  tx: Prisma.TransactionClient,
  params: {
    completionId: string;
    reviewerUserId?: string;
  },
) => {
  const completion = await tx.questCompletion.findUnique({
    where: { id: params.completionId },
    include: {
      user: true,
      quest: {
        include: {
          campaign: {
            include: {
              project: true,
            },
          },
        },
      },
    },
  });

  if (!completion) {
    throw new Error('Completion not found');
  }

  if (completion.status === 'VERIFIED') {
    return completion;
  }

  const grossReward = decimalToNumber(completion.quest.rewardUsdc);
  const userTier = await activeUserTier(tx, completion.userId);
  const referral = await rewardReferralChain(tx, {
    completedUserId: completion.userId,
    grossReward,
    completionId: completion.id,
  });
  const subscriptionBonus = roundMoney((grossReward - referral.level1Amount - referral.level2Amount) * tierBenefits(userTier).multiplier);
  const netReward = roundMoney(grossReward - referral.level1Amount - referral.level2Amount + subscriptionBonus);
  const platformCharge = roundMoney(grossReward + grossReward * (completion.quest.campaign.platformFeeBps / 10000));

  if (decimalToNumber(completion.quest.campaign.remainingUsdc) < platformCharge) {
    throw new Error('Campaign budget exhausted');
  }

  await creditUserBalance(tx, {
    userId: completion.userId,
    amount: netReward,
    type: LedgerEntryType.QUEST_REWARD,
    referenceType: 'quest_completion',
    referenceId: completion.id,
    metadata: {
      questId: completion.questId,
      campaignId: completion.quest.campaignId,
    },
  });

  if (subscriptionBonus > 0) {
    await creditUserBalance(tx, {
      userId: completion.userId,
      amount: subscriptionBonus,
      type: LedgerEntryType.SUBSCRIPTION_BONUS,
      referenceType: 'quest_completion',
      referenceId: completion.id,
      metadata: {
        tier: userTier,
      },
      countTowardsLifetime: false,
    });
  }

  await tx.questCompletion.update({
    where: { id: completion.id },
    data: {
      status: CompletionStatus.VERIFIED,
      rewardGrossUsdc: grossReward.toFixed(6),
      rewardNetUsdc: netReward.toFixed(6),
      referralLevel1Usdc: referral.level1Amount.toFixed(6),
      referralLevel2Usdc: referral.level2Amount.toFixed(6),
      subscriptionBonusUsdc: subscriptionBonus.toFixed(6),
      verifiedAt: new Date(),
      verificationLogs: {
        create: {
          reviewerUserId: params.reviewerUserId,
          method: params.reviewerUserId ? 'MANUAL_REVIEW' : 'AUTO_RULES',
          passed: true,
          rawEvidence: completion.evidence as Prisma.InputJsonValue,
        },
      },
    },
  });

  await tx.quest.update({
    where: { id: completion.questId },
    data: {
      currentCompletions: {
        increment: 1,
      },
      status: completion.quest.currentCompletions + 1 >= completion.quest.maxCompletions ? 'COMPLETED' : undefined,
    },
  });

  await tx.campaign.update({
    where: { id: completion.quest.campaignId },
    data: {
      spentUsdc: {
        increment: new Prisma.Decimal(platformCharge.toFixed(6)),
      },
      remainingUsdc: {
        decrement: new Prisma.Decimal(platformCharge.toFixed(6)),
      },
      status:
        decimalToNumber(completion.quest.campaign.remainingUsdc) - platformCharge <= 0
          ? 'PAUSED'
          : completion.quest.campaign.status,
    },
  });

  await createNotification(
    tx as unknown as PrismaClient,
    completion.userId,
    'QUEST_VERIFIED',
    'Quest verified',
    `Your quest completion has been verified and ${netReward.toFixed(2)} USDC was credited.`,
    { completionId: completion.id, amount: netReward },
  );

  return tx.questCompletion.findUniqueOrThrow({ where: { id: completion.id } });
};

export const verifyCompletionSubmission = async (
  tx: Prisma.TransactionClient,
  params: {
    completionId: string;
  },
) => {
  const completion = await tx.questCompletion.findUnique({
    where: { id: params.completionId },
    include: {
      quest: {
        include: {
          campaign: true,
        },
      },
      user: true,
    },
  });

  if (!completion) {
    throw new Error('Completion not found');
  }

  if (completion.quest.status !== 'ACTIVE' || completion.quest.campaign.status !== 'ACTIVE') {
    throw new Error('Quest is not active');
  }

  if (completion.user.sybilScore < completion.quest.minSybilScore) {
    await tx.questCompletion.update({
      where: { id: completion.id },
      data: {
        status: CompletionStatus.REJECTED,
        verificationLogs: {
          create: {
            method: 'AUTO_RULES',
            passed: false,
            failureReason: 'Sybil score below quest threshold',
            rawEvidence: completion.evidence as Prisma.InputJsonValue,
          },
        },
      },
    });

    await createNotification(
      tx as unknown as PrismaClient,
      completion.userId,
      'QUEST_REJECTED',
      'Quest rejected',
      'Your completion was rejected because your current sybil score is below the quest threshold.',
      { completionId: completion.id },
    );

    return tx.questCompletion.findUniqueOrThrow({ where: { id: completion.id } });
  }

  const evidence = ((completion.evidence ?? {}) as Record<string, unknown>) || {};
  const requirements = ((completion.quest.requirements ?? {}) as Record<string, unknown>) || {};
  const recentSubmissionCount = await tx.questCompletion.count({
    where: {
      userId: completion.userId,
      submittedAt: {
        gte: new Date(Date.now() - 3600_000),
      },
    },
  });

  const passed = validateEvidence(completion.quest.type, requirements, evidence);

  if (!passed) {
    await tx.questCompletion.update({
      where: { id: completion.id },
      data: {
        status: CompletionStatus.REJECTED,
        verificationLogs: {
          create: {
            method: 'AUTO_RULES',
            passed: false,
            failureReason: 'Evidence did not satisfy quest requirements',
            rawEvidence: completion.evidence as Prisma.InputJsonValue,
          },
        },
      },
    });

    await createNotification(
      tx as unknown as PrismaClient,
      completion.userId,
      'QUEST_REJECTED',
      'Quest rejected',
      'Your completion evidence did not meet the quest verification requirements.',
      { completionId: completion.id },
    );

    return tx.questCompletion.findUniqueOrThrow({ where: { id: completion.id } });
  }

  if (shouldManualReview(completion.quest.type, evidence, recentSubmissionCount)) {
    await tx.questCompletion.update({
      where: { id: completion.id },
      data: {
        status: CompletionStatus.PENDING_REVIEW,
        verificationLogs: {
          create: {
            method: 'AUTO_RULES',
            passed: true,
            failureReason: 'Queued for manual review',
            rawEvidence: completion.evidence as Prisma.InputJsonValue,
          },
        },
      },
    });

    return tx.questCompletion.findUniqueOrThrow({ where: { id: completion.id } });
  }

  return finalizeVerification(tx, { completionId: completion.id });
};

export const approveCompletionManually = async (
  tx: Prisma.TransactionClient,
  completionId: string,
  reviewerUserId: string,
) => finalizeVerification(tx, { completionId, reviewerUserId });

export const rejectCompletionManually = async (
  tx: Prisma.TransactionClient,
  params: {
    completionId: string;
    reviewerUserId: string;
    reason: string;
    fraud?: boolean;
  },
) => {
  const status = params.fraud ? CompletionStatus.FRAUD : CompletionStatus.REJECTED;

  const completion = await tx.questCompletion.update({
    where: { id: params.completionId },
    data: {
      status,
      verificationLogs: {
        create: {
          reviewerUserId: params.reviewerUserId,
          method: 'MANUAL_REVIEW',
          passed: false,
          failureReason: params.reason,
        },
      },
    },
  });

  return completion;
};
