import { beforeEach, describe, expect, it, vi } from 'vitest';

const creditUserBalanceMock = vi.hoisted(() => vi.fn(async () => undefined));
const rewardReferralChainMock = vi.hoisted(() => vi.fn(async () => ({ level1Amount: 0, level2Amount: 0 })));
const createNotificationMock = vi.hoisted(() => vi.fn(async () => undefined));

vi.mock('../../src/lib/balances', () => ({
  creditUserBalance: creditUserBalanceMock,
}));

vi.mock('../../src/lib/referrals', () => ({
  rewardReferralChain: rewardReferralChainMock,
}));

vi.mock('../../src/lib/notifications', () => ({
  createNotification: createNotificationMock,
}));

import { approveCompletionManually, rejectCompletionManually, verifyCompletionSubmission } from '../../src/lib/verification';

type VerificationLogRecord = {
  reviewerUserId?: string;
  method: 'AUTO_RULES' | 'MANUAL_REVIEW';
  passed: boolean;
  failureReason?: string;
  rawEvidence?: unknown;
};

type CompletionState = {
  id: string;
  questId: string;
  userId: string;
  status: 'SUBMITTED' | 'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED' | 'FRAUD';
  evidence: Record<string, unknown>;
  rewardGrossUsdc: string;
  rewardNetUsdc: string;
  referralLevel1Usdc: string;
  referralLevel2Usdc: string;
  subscriptionBonusUsdc: string;
  verifiedAt?: Date;
  user: {
    id: string;
    sybilScore: number;
  };
  quest: {
    id: string;
    campaignId: string;
    type: 'DEPOSIT' | 'CUSTOM';
    rewardUsdc: string;
    currentCompletions: number;
    maxCompletions: number;
    minSybilScore: number;
    requirements: Record<string, unknown>;
    status: 'ACTIVE' | 'PAUSED';
    campaign: {
      id: string;
      status: 'ACTIVE' | 'PAUSED';
      remainingUsdc: string;
      platformFeeBps: number;
      project: { id: string };
    };
  };
  verificationLogs: VerificationLogRecord[];
};

const createVerificationHarness = (overrides?: {
  type?: 'DEPOSIT' | 'CUSTOM';
  evidence?: Record<string, unknown>;
  requirements?: Record<string, unknown>;
  sybilScore?: number;
  minSybilScore?: number;
  recentSubmissionCount?: number;
  rewardUsdc?: string;
  campaignRemainingUsdc?: string;
  subscriptionTier?: 'FREE' | 'STARTER' | 'PRO' | 'ELITE';
}) => {
  const completion: CompletionState = {
    id: 'completion-1',
    questId: 'quest-1',
    userId: 'user-1',
    status: 'SUBMITTED',
    evidence: overrides?.evidence ?? { reference: 'deposit-1', amount: 80 },
    rewardGrossUsdc: '0.000000',
    rewardNetUsdc: '0.000000',
    referralLevel1Usdc: '0.000000',
    referralLevel2Usdc: '0.000000',
    subscriptionBonusUsdc: '0.000000',
    user: {
      id: 'user-1',
      sybilScore: overrides?.sybilScore ?? 75,
    },
    quest: {
      id: 'quest-1',
      campaignId: 'campaign-1',
      type: overrides?.type ?? 'DEPOSIT',
      rewardUsdc: overrides?.rewardUsdc ?? '100.000000',
      currentCompletions: 0,
      maxCompletions: 10,
      minSybilScore: overrides?.minSybilScore ?? 40,
      requirements: overrides?.requirements ?? { minAmount: 50 },
      status: 'ACTIVE',
      campaign: {
        id: 'campaign-1',
        status: 'ACTIVE',
        remainingUsdc: overrides?.campaignRemainingUsdc ?? '500.000000',
        platformFeeBps: 1500,
        project: { id: 'project-1' },
      },
    },
    verificationLogs: [],
  };

  let questUpdateArgs: unknown;
  let campaignUpdateArgs: unknown;

  const tx = {
    subscription: {
      findFirst: async () => (overrides?.subscriptionTier ? { tier: overrides.subscriptionTier } : null),
    },
    questCompletion: {
      findUnique: async () => completion,
      findUniqueOrThrow: async () => completion,
      count: async () => overrides?.recentSubmissionCount ?? 0,
      update: async ({ data }: { data: Record<string, unknown> }) => {
        if (data.status) {
          completion.status = data.status as CompletionState['status'];
        }
        if (typeof data.rewardGrossUsdc === 'string') {
          completion.rewardGrossUsdc = data.rewardGrossUsdc;
        }
        if (typeof data.rewardNetUsdc === 'string') {
          completion.rewardNetUsdc = data.rewardNetUsdc;
        }
        if (typeof data.referralLevel1Usdc === 'string') {
          completion.referralLevel1Usdc = data.referralLevel1Usdc;
        }
        if (typeof data.referralLevel2Usdc === 'string') {
          completion.referralLevel2Usdc = data.referralLevel2Usdc;
        }
        if (typeof data.subscriptionBonusUsdc === 'string') {
          completion.subscriptionBonusUsdc = data.subscriptionBonusUsdc;
        }
        if (data.verifiedAt instanceof Date) {
          completion.verifiedAt = data.verifiedAt;
        }
        const log = (data.verificationLogs as { create?: VerificationLogRecord })?.create;
        if (log) {
          completion.verificationLogs.push(log);
        }
        return completion;
      },
    },
    quest: {
      update: async (args: unknown) => {
        questUpdateArgs = args;
        completion.quest.currentCompletions += 1;
        return completion.quest;
      },
    },
    campaign: {
      update: async (args: unknown) => {
        campaignUpdateArgs = args;
        return completion.quest.campaign;
      },
    },
  };

  return { tx, completion, getQuestUpdateArgs: () => questUpdateArgs, getCampaignUpdateArgs: () => campaignUpdateArgs };
};

describe('verification engine', () => {
  beforeEach(() => {
    creditUserBalanceMock.mockClear();
    rewardReferralChainMock.mockClear();
    createNotificationMock.mockClear();
  });

  it('auto-verifies valid submissions and splits base reward from subscription bonus', async () => {
    rewardReferralChainMock.mockResolvedValueOnce({ level1Amount: 10, level2Amount: 5 });
    const harness = createVerificationHarness({ subscriptionTier: 'PRO' });

    const result = await verifyCompletionSubmission(harness.tx as never, { completionId: 'completion-1' });

    expect(result.status).toBe('VERIFIED');
    expect(result.rewardGrossUsdc).toBe('100.000000');
    expect(result.rewardNetUsdc).toBe('106.250000');
    expect(result.referralLevel1Usdc).toBe('10.000000');
    expect(result.referralLevel2Usdc).toBe('5.000000');
    expect(result.subscriptionBonusUsdc).toBe('21.250000');
    expect(creditUserBalanceMock).toHaveBeenCalledTimes(2);
    expect(creditUserBalanceMock).toHaveBeenNthCalledWith(
      1,
      harness.tx,
      expect.objectContaining({ amount: 85, type: 'QUEST_REWARD', referenceId: 'completion-1' }),
    );
    expect(creditUserBalanceMock).toHaveBeenNthCalledWith(
      2,
      harness.tx,
      expect.objectContaining({ amount: 21.25, type: 'SUBSCRIPTION_BONUS', countTowardsLifetime: false }),
    );
    expect(harness.getQuestUpdateArgs()).toEqual(
      expect.objectContaining({
        data: expect.objectContaining({
          currentCompletions: expect.objectContaining({ increment: 1 }),
        }),
      }),
    );
    expect(harness.getCampaignUpdateArgs()).toEqual(
      expect.objectContaining({
        data: expect.objectContaining({
          spentUsdc: expect.any(Object),
          remainingUsdc: expect.any(Object),
        }),
      }),
    );
    expect(createNotificationMock).toHaveBeenCalledWith(
      harness.tx,
      'user-1',
      'QUEST_VERIFIED',
      'Quest verified',
      expect.stringContaining('106.25 USDC was credited'),
      expect.objectContaining({ amount: 106.25 }),
    );
  });

  it('rejects submissions below the quest sybil threshold', async () => {
    const harness = createVerificationHarness({ sybilScore: 20, minSybilScore: 40 });

    const result = await verifyCompletionSubmission(harness.tx as never, { completionId: 'completion-1' });

    expect(result.status).toBe('REJECTED');
    expect(creditUserBalanceMock).not.toHaveBeenCalled();
    expect(createNotificationMock).toHaveBeenCalledWith(
      harness.tx,
      'user-1',
      'QUEST_REJECTED',
      'Quest rejected',
      expect.stringContaining('sybil score is below the quest threshold'),
      expect.any(Object),
    );
  });

  it('queues manual review for custom quests even when evidence is valid', async () => {
    const harness = createVerificationHarness({
      type: 'CUSTOM',
      evidence: { note: 'look-good' },
      requirements: {},
    });

    const result = await verifyCompletionSubmission(harness.tx as never, { completionId: 'completion-1' });

    expect(result.status).toBe('PENDING_REVIEW');
    expect(creditUserBalanceMock).not.toHaveBeenCalled();
    expect(harness.completion.verificationLogs.at(-1)).toEqual(
      expect.objectContaining({ method: 'AUTO_RULES', failureReason: 'Queued for manual review' }),
    );
  });

  it('manual approval records a manual review verification log', async () => {
    rewardReferralChainMock.mockResolvedValueOnce({ level1Amount: 0, level2Amount: 0 });
    const harness = createVerificationHarness({ subscriptionTier: 'FREE' });

    const result = await approveCompletionManually(harness.tx as never, 'completion-1', 'admin-1');

    expect(result.status).toBe('VERIFIED');
    expect(harness.completion.verificationLogs.at(-1)).toEqual(
      expect.objectContaining({ reviewerUserId: 'admin-1', method: 'MANUAL_REVIEW', passed: true }),
    );
  });

  it('manual rejection can mark a completion as fraud', async () => {
    const harness = createVerificationHarness();

    const result = await rejectCompletionManually(harness.tx as never, {
      completionId: 'completion-1',
      reviewerUserId: 'admin-2',
      reason: 'suspicious behavior',
      fraud: true,
    });

    expect(result.status).toBe('FRAUD');
    expect(harness.completion.verificationLogs.at(-1)).toEqual(
      expect.objectContaining({ reviewerUserId: 'admin-2', method: 'MANUAL_REVIEW', passed: false, failureReason: 'suspicious behavior' }),
    );
  });
});
