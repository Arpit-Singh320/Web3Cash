import { beforeEach, describe, expect, it, vi } from 'vitest';

type UserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  displayName?: string | null;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED' | 'REVIEW';
  referralCode: string;
  referredById?: string | null;
  sybilScore: number;
  sybilTier: 'LOW' | 'MEDIUM' | 'HIGH' | 'TRUSTED';
  kycStatus: 'NOT_REQUIRED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  emailVerifiedAt?: Date | null;
  lastActiveAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type BalanceRecord = {
  userId: string;
  availableUsdc: string;
  lockedUsdc: string;
  lifetimeEarnedUsdc: string;
  lifetimeWithdrawnUsdc: string;
};

type SubscriptionRecord = {
  id: string;
  userId: string;
  tier: 'FREE' | 'STARTER' | 'PRO' | 'ELITE';
  monthlyFeeUsdc: string;
  status: 'ACTIVE' | 'CANCELED' | 'EXPIRED';
  startsAt: Date;
  currentPeriodEnd: Date;
  canceledAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type WithdrawalRecord = {
  id: string;
  userId: string;
  amountUsdc: string;
  destinationAddress: string;
  ledgerEntryId: string;
  status: 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'COMPLETED' | 'CANCELED';
  requiresKyc: boolean;
  createdAt: Date;
};

type NotificationRecord = {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: unknown;
  createdAt: Date;
};

type PrismaMock = {
  user: {
    findUnique: ReturnType<typeof vi.fn>;
    findUniqueOrThrow: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  userBalance: {
    create: ReturnType<typeof vi.fn>;
  };
  subscription: {
    findFirst: ReturnType<typeof vi.fn>;
    updateMany: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  withdrawalRequest: {
    findMany: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
  };
  notification: {
    create: ReturnType<typeof vi.fn>;
    findMany: ReturnType<typeof vi.fn>;
  };
  $transaction: ReturnType<typeof vi.fn>;
};

const state = {
  users: [] as UserRecord[],
  balances: [] as BalanceRecord[],
  subscriptions: [] as SubscriptionRecord[],
  withdrawals: [] as WithdrawalRecord[],
  notifications: [] as NotificationRecord[],
};

let sequence = 1;
const nextId = (prefix: string) => `${prefix}-${sequence++}`;

const resetState = () => {
  sequence = 1;
  state.users = [];
  state.balances = [];
  state.subscriptions = [];
  state.withdrawals = [];
  state.notifications = [];
};

const matchUser = (where: Record<string, unknown>) => {
  if (typeof where.id === 'string') {
    return state.users.find((item) => item.id === where.id) ?? null;
  }
  if (typeof where.email === 'string') {
    return state.users.find((item) => item.email === where.email) ?? null;
  }
  if (typeof where.referralCode === 'string') {
    return state.users.find((item) => item.referralCode === where.referralCode) ?? null;
  }
  return null;
};

const prismaMock: PrismaMock = {
  user: {
    findUnique: vi.fn(async ({ where }: { where: Record<string, unknown> }) => matchUser(where)),
    findUniqueOrThrow: vi.fn(async ({ where }: { where: Record<string, unknown> }) => {
      const user = matchUser(where);
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    }),
    create: vi.fn(async ({ data }: { data: Partial<UserRecord> & { email: string; passwordHash: string; referralCode: string } }) => {
      const user: UserRecord = {
        id: data.id ?? nextId('user'),
        email: data.email,
        passwordHash: data.passwordHash,
        displayName: data.displayName ?? null,
        role: (data.role as UserRecord['role']) ?? 'USER',
        status: (data.status as UserRecord['status']) ?? 'ACTIVE',
        referralCode: data.referralCode,
        referredById: data.referredById ?? null,
        sybilScore: data.sybilScore ?? 45,
        sybilTier: (data.sybilTier as UserRecord['sybilTier']) ?? 'MEDIUM',
        kycStatus: (data.kycStatus as UserRecord['kycStatus']) ?? 'NOT_REQUIRED',
        emailVerifiedAt: data.emailVerifiedAt ?? null,
        lastActiveAt: data.lastActiveAt ?? null,
        createdAt: data.createdAt ?? new Date(),
        updatedAt: data.updatedAt ?? new Date(),
      };
      state.users.push(user);
      return user;
    }),
    update: vi.fn(async ({ where, data }: { where: { id: string }; data: Partial<UserRecord> }) => {
      const user = state.users.find((item) => item.id === where.id);
      if (!user) {
        throw new Error('User not found');
      }
      Object.assign(user, data, { updatedAt: new Date() });
      return user;
    }),
  },
  userBalance: {
    create: vi.fn(async ({ data }: { data: { userId: string } }) => {
      const balance: BalanceRecord = {
        userId: data.userId,
        availableUsdc: '0.000000',
        lockedUsdc: '0.000000',
        lifetimeEarnedUsdc: '0.000000',
        lifetimeWithdrawnUsdc: '0.000000',
      };
      state.balances.push(balance);
      return balance;
    }),
  },
  subscription: {
    findFirst: vi.fn(async ({ where }: { where: { userId: string; status: string; currentPeriodEnd?: { gt: Date } } }) => {
      const candidates = state.subscriptions
        .filter((item) => item.userId === where.userId && item.status === where.status)
        .filter((item) => !where.currentPeriodEnd?.gt || item.currentPeriodEnd > where.currentPeriodEnd.gt)
        .sort((a, b) => b.currentPeriodEnd.getTime() - a.currentPeriodEnd.getTime());
      return candidates[0] ?? null;
    }),
    updateMany: vi.fn(async ({ where, data }: { where: { userId: string; status: string }; data: Partial<SubscriptionRecord> }) => {
      let count = 0;
      for (const item of state.subscriptions) {
        if (item.userId === where.userId && item.status === where.status) {
          Object.assign(item, data, { updatedAt: new Date() });
          count += 1;
        }
      }
      return { count };
    }),
    create: vi.fn(async ({ data }: { data: Omit<SubscriptionRecord, 'id' | 'status' | 'startsAt' | 'createdAt' | 'updatedAt'> & Partial<SubscriptionRecord> }) => {
      const subscription: SubscriptionRecord = {
        id: nextId('sub'),
        userId: data.userId,
        tier: data.tier,
        monthlyFeeUsdc: data.monthlyFeeUsdc,
        status: data.status ?? 'ACTIVE',
        startsAt: data.startsAt ?? new Date(),
        currentPeriodEnd: data.currentPeriodEnd,
        canceledAt: data.canceledAt ?? null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      state.subscriptions.push(subscription);
      return subscription;
    }),
    update: vi.fn(async ({ where, data }: { where: { id: string }; data: Partial<SubscriptionRecord> }) => {
      const subscription = state.subscriptions.find((item) => item.id === where.id);
      if (!subscription) {
        throw new Error('Subscription not found');
      }
      Object.assign(subscription, data, { updatedAt: new Date() });
      return subscription;
    }),
  },
  withdrawalRequest: {
    findMany: vi.fn(async ({ where }: { where: { userId: string } }) => {
      return state.withdrawals
        .filter((item) => item.userId === where.userId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }),
    create: vi.fn(async ({ data }: { data: Omit<WithdrawalRecord, 'id' | 'status' | 'createdAt'> & Partial<WithdrawalRecord> }) => {
      const withdrawal: WithdrawalRecord = {
        id: nextId('withdrawal'),
        userId: data.userId,
        amountUsdc: data.amountUsdc,
        destinationAddress: data.destinationAddress,
        ledgerEntryId: data.ledgerEntryId,
        status: data.status ?? 'REQUESTED',
        requiresKyc: Boolean(data.requiresKyc),
        createdAt: new Date(),
      };
      state.withdrawals.push(withdrawal);
      return withdrawal;
    }),
  },
  notification: {
    create: vi.fn(async ({ data }: { data: Omit<NotificationRecord, 'id' | 'createdAt'> }) => {
      const notification: NotificationRecord = {
        id: nextId('notification'),
        ...data,
        createdAt: new Date(),
      };
      state.notifications.push(notification);
      return notification;
    }),
    findMany: vi.fn(async () => state.notifications),
  },
  $transaction: vi.fn(async <T>(callback: (tx: PrismaMock) => Promise<T>) => callback(prismaMock)),
};

vi.mock('../../src/lib/db', () => ({
  get prisma() {
    return prismaMock;
  },
}));

vi.mock('../../src/lib/referrals', async () => ({
  attachReferralLineage: vi.fn(async () => null),
  rewardReferralChain: vi.fn(async () => ({ level1Amount: 0, level2Amount: 0 })),
}));

vi.mock('../../src/lib/users', async () => {
  const actual = await vi.importActual<typeof import('../../src/lib/users')>('../../src/lib/users');
  return {
    ...actual,
    refreshUserSybilScore: vi.fn(async (_tx, userId: string) => {
      const user = state.users.find((item) => item.id === userId);
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    }),
  };
});
vi.mock('../../src/lib/balances', async () => {
  const actual = await vi.importActual<typeof import('../../src/lib/balances')>('../../src/lib/balances');
  return {
    ...actual,
    lockWithdrawalAmount: vi.fn(async (_tx, params: { userId: string; amount: number; destinationAddress: string }) => ({
      id: nextId('ledger'),
      userId: params.userId,
      amountUsdc: `-${params.amount.toFixed(6)}`,
      destinationAddress: params.destinationAddress,
    })),
  };
});

import { buildApp } from '../../src/app';

describe('app route flows', () => {
  beforeEach(() => {
    resetState();
  });

  const registerUser = async (app: Awaited<ReturnType<typeof buildApp>>, overrides?: Partial<{ email: string; password: string; displayName: string }>) => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {
        email: overrides?.email ?? 'user@example.com',
        password: overrides?.password ?? 'Password123!',
        displayName: overrides?.displayName ?? 'Alice',
      },
    });

    return response;
  };

  it('registers and logs in a user through the real Fastify app', async () => {
    const app = await buildApp();
    await app.ready();

    const registerResponse = await registerUser(app);
    expect(registerResponse.statusCode).toBe(201);
    const registerBody = registerResponse.json();
    expect(registerBody.user.email).toBe('user@example.com');
    expect(registerBody.token).toEqual(expect.any(String));
    expect(state.users).toHaveLength(1);
    expect(state.balances).toHaveLength(1);

    const loginResponse = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {
        email: 'user@example.com',
        password: 'Password123!',
      },
    });

    expect(loginResponse.statusCode).toBe(200);
    expect(loginResponse.json().user.email).toBe('user@example.com');

    await app.close();
  });

  it('creates, reads, and cancels subscriptions for an authenticated user', async () => {
    const app = await buildApp();
    await app.ready();

    const registerResponse = await registerUser(app, { email: 'sub@example.com' });
    const token = registerResponse.json().token as string;

    const subscribeResponse = await app.inject({
      method: 'POST',
      url: '/api/subscriptions/subscribe',
      headers: { authorization: `Bearer ${token}` },
      payload: { tier: 'PRO' },
    });

    expect(subscribeResponse.statusCode).toBe(201);
    expect(subscribeResponse.json().subscription.monthlyFeeUsdc).toBe('10.000000');

    const currentResponse = await app.inject({
      method: 'GET',
      url: '/api/subscriptions/me',
      headers: { authorization: `Bearer ${token}` },
    });

    expect(currentResponse.statusCode).toBe(200);
    expect(currentResponse.json().tier).toBe('PRO');

    const cancelResponse = await app.inject({
      method: 'POST',
      url: '/api/subscriptions/cancel',
      headers: { authorization: `Bearer ${token}` },
    });

    expect(cancelResponse.statusCode).toBe(200);
    expect(cancelResponse.json()).toEqual({ canceled: true });
    expect(state.subscriptions[0]?.status).toBe('CANCELED');

    await app.close();
  });

  it('enforces KYC for large withdrawals and creates a withdrawal when verified', async () => {
    const app = await buildApp();
    await app.ready();

    const registerResponse = await registerUser(app, { email: 'withdraw@example.com' });
    const token = registerResponse.json().token as string;

    const rejectedResponse = await app.inject({
      method: 'POST',
      url: '/api/withdrawals',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        amountUsdc: 600,
        destinationAddress: '0xwithdraw',
      },
    });

    expect(rejectedResponse.statusCode).toBe(400);
    expect(rejectedResponse.json().message).toContain('KYC verification required');

    state.users[0]!.kycStatus = 'VERIFIED';

    const approvedResponse = await app.inject({
      method: 'POST',
      url: '/api/withdrawals',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        amountUsdc: 600,
        destinationAddress: '0xwithdraw',
      },
    });

    expect(approvedResponse.statusCode).toBe(201);
    expect(approvedResponse.json().withdrawal.requiresKyc).toBe(true);
    expect(state.withdrawals).toHaveLength(1);
    expect(state.notifications).toHaveLength(1);

    await app.close();
  });
});
