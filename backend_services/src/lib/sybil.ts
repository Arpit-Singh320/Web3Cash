import { SybilTier, type User } from '@prisma/client';

export const deriveSybilTier = (score: number): SybilTier => {
  if (score >= 80) {
    return 'TRUSTED';
  }

  if (score >= 65) {
    return 'HIGH';
  }

  if (score >= 40) {
    return 'MEDIUM';
  }

  return 'LOW';
};

export const computeSybilScore = (user: Pick<User, 'createdAt' | 'emailVerifiedAt' | 'kycStatus'>, stats: {
  walletCount: number;
  successfulCompletions: number;
  rejectedCompletions: number;
  completedWithdrawals: number;
}): { score: number; tier: SybilTier; breakdown: Record<string, number> } => {
  const ageInDays = Math.max(0, Math.floor((Date.now() - user.createdAt.getTime()) / 86400000));
  const breakdown = {
    base: 30,
    emailVerified: user.emailVerifiedAt ? 10 : 0,
    kyc: user.kycStatus === 'VERIFIED' ? 15 : 0,
    wallets: Math.min(stats.walletCount * 5, 10),
    successfulCompletions: Math.min(stats.successfulCompletions * 4, 20),
    completedWithdrawals: Math.min(stats.completedWithdrawals * 5, 10),
    accountAge: ageInDays >= 180 ? 10 : ageInDays >= 30 ? 6 : ageInDays >= 7 ? 3 : 0,
    rejectedPenalty: Math.min(stats.rejectedCompletions * 5, 25),
  };

  const score = Math.max(
    0,
    Math.min(
      100,
      breakdown.base +
        breakdown.emailVerified +
        breakdown.kyc +
        breakdown.wallets +
        breakdown.successfulCompletions +
        breakdown.completedWithdrawals +
        breakdown.accountAge -
        breakdown.rejectedPenalty,
    ),
  );

  return {
    score,
    tier: deriveSybilTier(score),
    breakdown,
  };
};
