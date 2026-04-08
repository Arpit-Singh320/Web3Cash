import { QuestAccessTier, SubscriptionTier } from '@prisma/client';

export type TierBenefits = {
  multiplier: number;
  l1Rate: number;
  l2Rate: number;
  priorityFactor: number;
};

const tierBenefitsMap: Record<SubscriptionTier, TierBenefits> = {
  FREE: { multiplier: 0, l1Rate: 0.1, l2Rate: 0.03, priorityFactor: 1 },
  STARTER: { multiplier: 0.1, l1Rate: 0.12, l2Rate: 0.03, priorityFactor: 2 },
  PRO: { multiplier: 0.25, l1Rate: 0.14, l2Rate: 0.05, priorityFactor: 4 },
  ELITE: { multiplier: 0.5, l1Rate: 0.15, l2Rate: 0.07, priorityFactor: 10 },
};

export const tierBenefits = (tier: SubscriptionTier): TierBenefits => tierBenefitsMap[tier];

const tierOrder: SubscriptionTier[] = ['FREE', 'STARTER', 'PRO', 'ELITE'];

export const tierAtLeast = (actual: SubscriptionTier, required: QuestAccessTier): boolean => {
  const actualIndex = tierOrder.indexOf(actual);
  const requiredIndex = tierOrder.indexOf(required as SubscriptionTier);
  return actualIndex >= requiredIndex;
};

export const tierPrice = (tier: SubscriptionTier): number => {
  switch (tier) {
    case 'STARTER':
      return 5;
    case 'PRO':
      return 10;
    case 'ELITE':
      return 25;
    default:
      return 0;
  }
};
