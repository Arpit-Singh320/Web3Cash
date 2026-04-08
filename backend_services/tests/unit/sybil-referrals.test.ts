import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeSybilScore, deriveSybilTier } from '../../src/lib/sybil';

const creditUserBalanceMock = vi.hoisted(() => vi.fn(async () => undefined));
const createNotificationMock = vi.hoisted(() => vi.fn(async () => undefined));

vi.mock('../../src/lib/balances', () => ({
  creditUserBalance: creditUserBalanceMock,
}));

vi.mock('../../src/lib/notifications', () => ({
  createNotification: createNotificationMock,
}));

import { attachReferralLineage, rewardReferralChain } from '../../src/lib/referrals';

describe('sybil scoring', () => {
  it('derives the correct tier thresholds', () => {
    expect(deriveSybilTier(80)).toBe('TRUSTED');
    expect(deriveSybilTier(65)).toBe('HIGH');
    expect(deriveSybilTier(40)).toBe('MEDIUM');
    expect(deriveSybilTier(39)).toBe('LOW');
  });

  it('computes a bounded score with detailed breakdown', () => {
    const result = computeSybilScore(
      {
        createdAt: new Date(Date.now() - 200 * 86400000),
        emailVerifiedAt: new Date(),
        kycStatus: 'VERIFIED',
      } as never,
      {
        walletCount: 5,
        successfulCompletions: 10,
        rejectedCompletions: 1,
        completedWithdrawals: 3,
      },
    );

    expect(result.score).toBe(100);
    expect(result.tier).toBe('TRUSTED');
    expect(result.breakdown.wallets).toBe(10);
    expect(result.breakdown.successfulCompletions).toBe(20);
  });

  it('never drops below zero even with heavy rejection penalties', () => {
    const result = computeSybilScore(
      {
        createdAt: new Date(),
        emailVerifiedAt: null,
        kycStatus: 'NOT_REQUIRED',
      } as never,
      {
        walletCount: 0,
        successfulCompletions: 0,
        rejectedCompletions: 20,
        completedWithdrawals: 0,
      },
    );

    expect(result.score).toBe(5);
    expect(result.tier).toBe('LOW');
  });
});

describe('referral lineage and rewards', () => {
  beforeEach(() => {
    creditUserBalanceMock.mockClear();
    createNotificationMock.mockClear();
  });

  it('attaches both level 1 and level 2 referral lineage', async () => {
    const userUpdates: Array<{ where: { id: string }; data: { referredById: string } }> = [];
    const upserts: Array<{ where: { referrerId_refereeId_level: { referrerId: string; refereeId: string; level: number } } }> = [];

    const tx = {
      user: {
        findUnique: async ({ where }: { where: { referralCode: string } }) => {
          if (where.referralCode === 'W3C-REF1') {
            return {
              id: 'referrer-1',
              referredById: 'referrer-2',
            };
          }
          return null;
        },
        update: async (args: { where: { id: string }; data: { referredById: string } }) => {
          userUpdates.push(args);
          return args;
        },
      },
      referral: {
        upsert: async (args: { where: { referrerId_refereeId_level: { referrerId: string; refereeId: string; level: number } } }) => {
          upserts.push(args);
          return args;
        },
      },
    };

    const result = await attachReferralLineage(tx as never, 'user-123', 'W3C-REF1');

    expect(result).toBe('referrer-1');
    expect(userUpdates).toHaveLength(1);
    expect(userUpdates[0]?.data.referredById).toBe('referrer-1');
    expect(upserts).toHaveLength(2);
    expect(upserts.map((item) => item.where.referrerId_refereeId_level.level)).toEqual([1, 2]);
  });

  it('ignores invalid or self referral codes', async () => {
    const tx = {
      user: {
        findUnique: async () => ({ id: 'user-123', referredById: null }),
        update: async () => {
          throw new Error('should not update');
        },
      },
      referral: {
        upsert: async () => {
          throw new Error('should not upsert');
        },
      },
    };

    const result = await attachReferralLineage(tx as never, 'user-123', 'SELF');
    expect(result).toBeNull();
  });

  it('rewards both referral levels using the active subscription tiers', async () => {
    const referralUpdates: Array<{ data: { earnedUsdcTotal: { increment: { toString: () => string } } } }> = [];

    const tx = {
      user: {
        findUnique: async () => ({
          id: 'user-1',
          referredById: 'referrer-1',
          referredBy: {
            id: 'referrer-1',
            referredById: 'referrer-2',
            displayName: 'Level One',
            referralCode: 'REF1',
          },
          displayName: 'Completed User',
        }),
      },
      subscription: {
        findFirst: async ({ where }: { where: { userId: string } }) => {
          if (where.userId === 'referrer-1') {
            return { tier: 'PRO' };
          }
          if (where.userId === 'referrer-2') {
            return { tier: 'ELITE' };
          }
          return null;
        },
      },
      referral: {
        update: async (args: { data: { earnedUsdcTotal: { increment: { toString: () => string } } } }) => {
          referralUpdates.push(args);
          return args;
        },
      },
    };

    const result = await rewardReferralChain(tx as never, {
      completedUserId: 'user-1',
      grossReward: 100,
      completionId: 'completion-1',
    });

    expect(result).toEqual({ level1Amount: 14, level2Amount: 7 });
    expect(creditUserBalanceMock).toHaveBeenCalledTimes(2);
    expect(creditUserBalanceMock).toHaveBeenNthCalledWith(
      1,
      tx,
      expect.objectContaining({ userId: 'referrer-1', amount: 14, referenceId: 'completion-1' }),
    );
    expect(creditUserBalanceMock).toHaveBeenNthCalledWith(
      2,
      tx,
      expect.objectContaining({ userId: 'referrer-2', amount: 7, referenceId: 'completion-1' }),
    );
    expect(referralUpdates).toHaveLength(2);
    expect(createNotificationMock).toHaveBeenCalledTimes(2);
  });
});
