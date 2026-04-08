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

type ProjectApplicationRecord = {
  id: string;
  applicantUserId: string;
  companyName: string;
  website: string;
  twitterHandle?: string | null;
  telegramHandle?: string | null;
  description?: string | null;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
  reviewNotes?: string | null;
  reviewedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type ProjectRecord = {
  id: string;
  applicationId?: string | null;
  name: string;
  slug: string;
  website: string;
  twitterHandle?: string | null;
  telegramHandle?: string | null;
  description?: string | null;
  verificationStatus: 'PENDING' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';
  kycStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  escrowBalanceUsdc: string;
  minimumEscrowUsdc: string;
  approvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type ProjectMemberRecord = {
  id: string;
  projectId: string;
  userId: string;
  role: 'OWNER' | 'MANAGER' | 'ANALYST';
  createdAt: Date;
};

type CampaignRecord = {
  id: string;
  projectId: string;
  name: string;
  description?: string | null;
  status: 'ACTIVE' | 'DRAFT' | 'PAUSED' | 'COMPLETED' | 'CANCELED';
  budgetUsdc: string;
  remainingUsdc: string;
  spentUsdc: string;
  platformFeeBps: number;
  startsAt: Date;
  endsAt: Date;
  createdAt: Date;
  updatedAt: Date;
};

type ReferralRecord = {
  id: string;
  referrerId: string;
  refereeId: string;
  level: number;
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

const state = {
  users: [] as UserRecord[],
  balances: [] as BalanceRecord[],
  projectApplications: [] as ProjectApplicationRecord[],
  projects: [] as ProjectRecord[],
  projectMembers: [] as ProjectMemberRecord[],
  campaigns: [] as CampaignRecord[],
  referrals: [] as ReferralRecord[],
  notifications: [] as NotificationRecord[],
};

let sequence = 1;
const nextId = (prefix: string) => `${prefix}-${sequence++}`;

const resetState = () => {
  sequence = 1;
  state.users = [];
  state.balances = [];
  state.projectApplications = [];
  state.projects = [];
  state.projectMembers = [];
  state.campaigns = [];
  state.referrals = [];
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

const attachReferralLineageMock = vi.hoisted(() => vi.fn(async () => null));
const refreshUserSybilScoreMock = vi.hoisted(() => vi.fn(async (_tx, userId: string) => state.users.find((item) => item.id === userId) ?? null));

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
  projectApplication: {
    findFirst: ReturnType<typeof vi.fn>;
    findMany: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  project: {
    findUnique: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  projectMember: {
    create: ReturnType<typeof vi.fn>;
    findFirst: ReturnType<typeof vi.fn>;
    findMany: ReturnType<typeof vi.fn>;
  };
  campaign: {
    create: ReturnType<typeof vi.fn>;
  };
  referral: {
    findMany: ReturnType<typeof vi.fn>;
  };
  notification: {
    create: ReturnType<typeof vi.fn>;
  };
  $transaction: ReturnType<typeof vi.fn>;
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
  projectApplication: {
    findFirst: vi.fn(async ({ where }: { where: { applicantUserId: string; status: { in: string[] } } }) => {
      return (
        state.projectApplications.find(
          (item) => item.applicantUserId === where.applicantUserId && where.status.in.includes(item.status),
        ) ?? null
      );
    }),
    findMany: vi.fn(async ({ where }: { where: { status: { in: string[] } } }) => {
      return state.projectApplications
        .filter((item) => where.status.in.includes(item.status))
        .map((application) => ({
          ...application,
          applicant: state.users.find((user) => user.id === application.applicantUserId) ?? null,
          project: state.projects.find((project) => project.applicationId === application.id) ?? null,
        }));
    }),
    create: vi.fn(async ({ data }: { data: Omit<ProjectApplicationRecord, 'id' | 'status' | 'createdAt' | 'updatedAt'> & Partial<ProjectApplicationRecord> }) => {
      const application: ProjectApplicationRecord = {
        id: nextId('application'),
        applicantUserId: data.applicantUserId,
        companyName: data.companyName,
        website: data.website,
        twitterHandle: data.twitterHandle ?? null,
        telegramHandle: data.telegramHandle ?? null,
        description: data.description ?? null,
        status: data.status ?? 'SUBMITTED',
        reviewNotes: data.reviewNotes ?? null,
        reviewedAt: data.reviewedAt ?? null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      state.projectApplications.push(application);
      return application;
    }),
    update: vi.fn(async ({ where, data }: { where: { id: string }; data: Partial<ProjectApplicationRecord> }) => {
      const application = state.projectApplications.find((item) => item.id === where.id);
      if (!application) {
        throw new Error('Application not found');
      }
      Object.assign(application, data, { updatedAt: new Date() });
      return application;
    }),
  },
  project: {
    findUnique: vi.fn(async ({ where }: { where: Record<string, unknown> }) => {
      const project = typeof where.id === 'string'
        ? state.projects.find((item) => item.id === where.id) ?? null
        : typeof where.slug === 'string'
          ? state.projects.find((item) => item.slug === where.slug) ?? null
          : null;
      if (!project) {
        return null;
      }
      return {
        ...project,
        application: project.applicationId ? state.projectApplications.find((item) => item.id === project.applicationId) ?? null : null,
        members: state.projectMembers.filter((item) => item.projectId === project.id),
      };
    }),
    create: vi.fn(async ({ data }: { data: Omit<ProjectRecord, 'id' | 'verificationStatus' | 'kycStatus' | 'escrowBalanceUsdc' | 'minimumEscrowUsdc' | 'createdAt' | 'updatedAt'> & Partial<ProjectRecord> }) => {
      const project: ProjectRecord = {
        id: nextId('project'),
        applicationId: data.applicationId ?? null,
        name: data.name,
        slug: data.slug,
        website: data.website,
        twitterHandle: data.twitterHandle ?? null,
        telegramHandle: data.telegramHandle ?? null,
        description: data.description ?? null,
        verificationStatus: data.verificationStatus ?? 'PENDING',
        kycStatus: data.kycStatus ?? 'PENDING',
        escrowBalanceUsdc: data.escrowBalanceUsdc ?? '0.000000',
        minimumEscrowUsdc: data.minimumEscrowUsdc ?? '500.000000',
        approvedAt: data.approvedAt ?? null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      state.projects.push(project);
      return project;
    }),
    update: vi.fn(async ({ where, data }: { where: { id: string }; data: Partial<ProjectRecord> & { escrowBalanceUsdc?: { decrement?: string; increment?: string } } }) => {
      const project = state.projects.find((item) => item.id === where.id);
      if (!project) {
        throw new Error('Project not found');
      }
      if (data.escrowBalanceUsdc) {
        const current = Number(project.escrowBalanceUsdc);
        const increment = data.escrowBalanceUsdc.increment ? Number(data.escrowBalanceUsdc.increment) : 0;
        const decrement = data.escrowBalanceUsdc.decrement ? Number(data.escrowBalanceUsdc.decrement) : 0;
        project.escrowBalanceUsdc = (current + increment - decrement).toFixed(6);
      }
      Object.assign(project, { ...data, escrowBalanceUsdc: project.escrowBalanceUsdc, updatedAt: new Date() });
      return project;
    }),
  },
  projectMember: {
    create: vi.fn(async ({ data }: { data: Omit<ProjectMemberRecord, 'id' | 'createdAt'> & Partial<ProjectMemberRecord> }) => {
      const member: ProjectMemberRecord = {
        id: nextId('member'),
        projectId: data.projectId,
        userId: data.userId,
        role: data.role ?? 'ANALYST',
        createdAt: new Date(),
      };
      state.projectMembers.push(member);
      return member;
    }),
    findFirst: vi.fn(async ({ where }: { where: { projectId: string; userId?: string; role?: string } }) => {
      const membership = state.projectMembers.find(
        (item) => item.projectId === where.projectId && (where.userId ? item.userId === where.userId : true) && (where.role ? item.role === where.role : true),
      ) ?? null;

      if (!membership) {
        return null;
      }

      return {
        ...membership,
        project: state.projects.find((project) => project.id === membership.projectId) ?? null,
      };
    }),
    findMany: vi.fn(async ({ where }: { where: { userId: string } }) => {
      return state.projectMembers
        .filter((item) => item.userId === where.userId)
        .map((membership) => ({
          ...membership,
          project: {
            ...(state.projects.find((project) => project.id === membership.projectId) as ProjectRecord),
            campaigns: state.campaigns.filter((campaign) => campaign.projectId === membership.projectId),
          },
        }));
    }),
  },
  campaign: {
    create: vi.fn(async ({ data }: { data: Omit<CampaignRecord, 'id' | 'createdAt' | 'updatedAt' | 'spentUsdc'> & Partial<CampaignRecord> }) => {
      const campaign: CampaignRecord = {
        id: nextId('campaign'),
        projectId: data.projectId,
        name: data.name,
        description: data.description ?? null,
        status: data.status ?? 'ACTIVE',
        budgetUsdc: data.budgetUsdc,
        remainingUsdc: data.remainingUsdc,
        spentUsdc: data.spentUsdc ?? '0.000000',
        platformFeeBps: data.platformFeeBps,
        startsAt: data.startsAt,
        endsAt: data.endsAt,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      state.campaigns.push(campaign);
      return campaign;
    }),
  },
  referral: {
    findMany: vi.fn(async ({ where }: { where: { referrerId?: string; refereeId?: string } }) => {
      return state.referrals
        .filter((item) => (where.referrerId ? item.referrerId === where.referrerId : true) && (where.refereeId ? item.refereeId === where.refereeId : true))
        .map((item) => ({
          ...item,
          referrer: state.users.find((user) => user.id === item.referrerId) ?? null,
          referee: state.users.find((user) => user.id === item.refereeId) ?? null,
        }));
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
  },
  $transaction: vi.fn(async <T>(callback: (tx: PrismaMock) => Promise<T>) => callback(prismaMock)),
};

vi.mock('../../src/lib/db', () => ({
  get prisma() {
    return prismaMock;
  },
}));

vi.mock('../../src/lib/referrals', async () => ({
  attachReferralLineage: attachReferralLineageMock,
  rewardReferralChain: vi.fn(async () => ({ level1Amount: 0, level2Amount: 0 })),
}));

vi.mock('../../src/lib/users', async () => {
  const actual = await vi.importActual<typeof import('../../src/lib/users')>('../../src/lib/users');
  return {
    ...actual,
    refreshUserSybilScore: refreshUserSybilScoreMock,
  };
});

import { buildApp } from '../../src/app';

describe('project, referral, and admin routes', () => {
  beforeEach(() => {
    resetState();
    attachReferralLineageMock.mockClear();
    refreshUserSybilScoreMock.mockClear();
  });

  const registerUser = async (app: Awaited<ReturnType<typeof buildApp>>, email: string) => {
    return app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {
        email,
        password: 'Password123!',
        displayName: 'Builder',
      },
    });
  };

  it('creates a project application, project shell, and owner membership', async () => {
    const app = await buildApp();
    await app.ready();

    const registerResponse = await registerUser(app, 'founder@example.com');
    const token = registerResponse.json().token as string;

    const response = await app.inject({
      method: 'POST',
      url: '/api/projects/applications',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        companyName: 'Acme Labs',
        website: 'https://acme.example',
        twitterHandle: '@acme',
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().project.slug).toBe('acme-labs');
    expect(state.projectApplications).toHaveLength(1);
    expect(state.projects).toHaveLength(1);
    expect(state.projectMembers[0]).toEqual(expect.objectContaining({ role: 'OWNER', userId: state.users[0]?.id }));

    await app.close();
  });

  it('rejects duplicate active project applications for the same user', async () => {
    const app = await buildApp();
    await app.ready();

    const registerResponse = await registerUser(app, 'duplicate@example.com');
    const token = registerResponse.json().token as string;

    const payload = {
      companyName: 'Dup Labs',
      website: 'https://dup.example',
    };

    const first = await app.inject({
      method: 'POST',
      url: '/api/projects/applications',
      headers: { authorization: `Bearer ${token}` },
      payload,
    });

    const second = await app.inject({
      method: 'POST',
      url: '/api/projects/applications',
      headers: { authorization: `Bearer ${token}` },
      payload,
    });

    expect(first.statusCode).toBe(201);
    expect(second.statusCode).toBe(409);
    expect(second.json().message).toContain('active project application');

    await app.close();
  });

  it('blocks campaign creation until the project is verified', async () => {
    const app = await buildApp();
    await app.ready();

    const registerResponse = await registerUser(app, 'campaign@example.com');
    const token = registerResponse.json().token as string;

    const applicationResponse = await app.inject({
      method: 'POST',
      url: '/api/projects/applications',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        companyName: 'Campaign Labs',
        website: 'https://campaign.example',
      },
    });

    const projectId = applicationResponse.json().project.id as string;

    const response = await app.inject({
      method: 'POST',
      url: `/api/projects/${projectId}/campaigns`,
      headers: { authorization: `Bearer ${token}` },
      payload: {
        name: 'Spring Growth',
        budgetUsdc: 100,
        startsAt: new Date(Date.now() + 3600000).toISOString(),
        endsAt: new Date(Date.now() + 7200000).toISOString(),
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().message).toContain('Project must be verified');

    await app.close();
  });

  it('returns referral graph data for the authenticated user', async () => {
    const app = await buildApp();
    await app.ready();

    const registerResponse = await registerUser(app, 'referrals@example.com');
    const token = registerResponse.json().token as string;
    const currentUser = state.users[0]!;

    const referrer: UserRecord = {
      id: 'referrer-1',
      email: 'referrer@example.com',
      passwordHash: 'hash',
      displayName: 'Referrer',
      role: 'USER',
      status: 'ACTIVE',
      referralCode: 'W3C-REF',
      referredById: null,
      sybilScore: 60,
      sybilTier: 'HIGH',
      kycStatus: 'NOT_REQUIRED',
      emailVerifiedAt: new Date(),
      lastActiveAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const referee: UserRecord = {
      id: 'referee-1',
      email: 'referee@example.com',
      passwordHash: 'hash',
      displayName: 'Referee',
      role: 'USER',
      status: 'ACTIVE',
      referralCode: 'W3C-REF2',
      referredById: currentUser.id,
      sybilScore: 50,
      sybilTier: 'MEDIUM',
      kycStatus: 'NOT_REQUIRED',
      emailVerifiedAt: new Date(),
      lastActiveAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    state.users.push(referrer, referee);
    currentUser.referredById = referrer.id;
    state.referrals.push(
      { id: 'edge-1', referrerId: currentUser.id, refereeId: referee.id, level: 1, createdAt: new Date() },
      { id: 'edge-2', referrerId: referrer.id, refereeId: currentUser.id, level: 1, createdAt: new Date() },
    );

    const response = await app.inject({
      method: 'GET',
      url: '/api/referrals/me',
      headers: { authorization: `Bearer ${token}` },
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.referralCode).toBe(currentUser.referralCode);
    expect(body.referredById).toBe(referrer.id);
    expect(body.outgoing).toHaveLength(1);
    expect(body.incoming).toHaveLength(1);

    await app.close();
  });

  it('forbids non-admin users from accessing admin queues', async () => {
    const app = await buildApp();
    await app.ready();

    const registerResponse = await registerUser(app, 'useronly@example.com');
    const token = registerResponse.json().token as string;

    const response = await app.inject({
      method: 'GET',
      url: '/api/admin/projects/pending',
      headers: { authorization: `Bearer ${token}` },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json().message).toBe('Forbidden');

    await app.close();
  });

  it('allows an admin to approve a project and notifies the owner', async () => {
    const app = await buildApp();
    await app.ready();

    const registerResponse = await registerUser(app, 'owner@example.com');
    const ownerToken = registerResponse.json().token as string;

    const applicationResponse = await app.inject({
      method: 'POST',
      url: '/api/projects/applications',
      headers: { authorization: `Bearer ${ownerToken}` },
      payload: {
        companyName: 'Review Labs',
        website: 'https://review.example',
      },
    });

    const projectId = applicationResponse.json().project.id as string;
    const adminToken = await app.jwt.sign({
      userId: 'admin-1',
      email: 'admin@example.com',
      role: 'ADMIN',
    });

    const response = await app.inject({
      method: 'POST',
      url: `/api/admin/projects/${projectId}/review`,
      headers: { authorization: `Bearer ${adminToken}` },
      payload: {
        approved: true,
        reviewNotes: 'Looks good',
      },
    });

    expect(response.statusCode).toBe(200);
    expect(state.projectApplications[0]?.status).toBe('APPROVED');
    expect(state.projects[0]?.verificationStatus).toBe('VERIFIED');
    expect(state.projects[0]?.kycStatus).toBe('VERIFIED');
    expect(state.notifications).toHaveLength(1);
    expect(state.notifications[0]).toEqual(expect.objectContaining({ userId: state.users[0]?.id, type: 'PROJECT_APPROVED' }));

    await app.close();
  });
});
