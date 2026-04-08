import { FastifyPluginAsync } from 'fastify';
import { CampaignStatus, ProjectMemberRole, ProjectVerificationStatus, QuestAccessTier, QuestStatus, QuestType } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/db';
import { parseBody } from '../lib/http';
import { generateUniqueSlug } from '../lib/unique';
import { createNotification } from '../lib/notifications';

const applicationSchema = z.object({
  companyName: z.string().min(2),
  website: z.string().url(),
  twitterHandle: z.string().optional(),
  telegramHandle: z.string().optional(),
  description: z.string().optional(),
});

const topUpSchema = z.object({
  amountUsdc: z.coerce.number().positive(),
});

const campaignSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  budgetUsdc: z.coerce.number().positive(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  platformFeeBps: z.coerce.number().int().min(0).max(10000).default(1500),
});

const questSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  type: z.nativeEnum(QuestType),
  rewardUsdc: z.coerce.number().positive(),
  maxCompletions: z.coerce.number().int().positive(),
  minSybilScore: z.coerce.number().int().min(0).max(100).default(40),
  accessTier: z.nativeEnum(QuestAccessTier).default('FREE'),
  requirements: z.record(z.string(), z.any()).optional(),
});

const ensureProjectAccess = async (userId: string, projectId: string) => {
  const membership = await prisma.projectMember.findFirst({
    where: {
      userId,
      projectId,
    },
    include: {
      project: true,
    },
  });

  if (!membership) {
    throw new Error('Project access denied');
  }

  return membership;
};

export const projectRoutes: FastifyPluginAsync = async (app) => {
  app.post('/projects/applications', { preHandler: app.authenticate }, async (request, reply) => {
    const userId = request.authUser!.userId;
    const body = parseBody(applicationSchema, request.body);

    const existing = await prisma.projectApplication.findFirst({
      where: {
        applicantUserId: userId,
        status: { in: ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED'] },
      },
    });

    if (existing) {
      return reply.code(409).send({ message: 'An active project application already exists' });
    }

    const result = await prisma.$transaction(async (tx) => {
      const application = await tx.projectApplication.create({
        data: {
          applicantUserId: userId,
          companyName: body.companyName,
          website: body.website,
          twitterHandle: body.twitterHandle,
          telegramHandle: body.telegramHandle,
          description: body.description,
        },
      });

      const project = await tx.project.create({
        data: {
          applicationId: application.id,
          name: body.companyName,
          slug: await generateUniqueSlug(tx, body.companyName),
          website: body.website,
          twitterHandle: body.twitterHandle,
          telegramHandle: body.telegramHandle,
          description: body.description,
        },
      });

      await tx.projectMember.create({
        data: {
          projectId: project.id,
          userId,
          role: ProjectMemberRole.OWNER,
        },
      });

      return { application, project };
    });

    return reply.code(201).send(result);
  });

  app.get('/projects/mine', { preHandler: app.authenticate }, async (request) => {
    const memberships = await prisma.projectMember.findMany({
      where: { userId: request.authUser!.userId },
      include: {
        project: {
          include: {
            campaigns: true,
          },
        },
      },
    });

    return { memberships };
  });

  app.post('/projects/:projectId/escrow/top-up', { preHandler: app.authenticate }, async (request, reply) => {
    const userId = request.authUser!.userId;
    const projectId = (request.params as { projectId: string }).projectId;
    const body = parseBody(topUpSchema, request.body);

    try {
      const membership = await ensureProjectAccess(userId, projectId);

      if (membership.role === 'ANALYST') {
        return reply.code(403).send({ message: 'Insufficient project permissions' });
      }

      const project = await prisma.project.update({
        where: { id: projectId },
        data: {
          escrowBalanceUsdc: {
            increment: body.amountUsdc.toFixed(6),
          },
        },
      });

      return { project };
    } catch (error) {
      return reply.code(403).send({ message: error instanceof Error ? error.message : 'Forbidden' });
    }
  });

  app.post('/projects/:projectId/campaigns', { preHandler: app.authenticate }, async (request, reply) => {
    const userId = request.authUser!.userId;
    const projectId = (request.params as { projectId: string }).projectId;
    const body = parseBody(campaignSchema, request.body);

    try {
      const membership = await ensureProjectAccess(userId, projectId);

      if (membership.role === 'ANALYST') {
        return reply.code(403).send({ message: 'Insufficient project permissions' });
      }

      if (membership.project.verificationStatus !== ProjectVerificationStatus.VERIFIED) {
        return reply.code(400).send({ message: 'Project must be verified before creating campaigns' });
      }

      const startsAt = new Date(body.startsAt);
      const endsAt = new Date(body.endsAt);

      if (startsAt >= endsAt) {
        return reply.code(400).send({ message: 'Campaign start must be before end' });
      }

      if (Number(membership.project.escrowBalanceUsdc) < body.budgetUsdc) {
        return reply.code(400).send({ message: 'Insufficient escrow balance' });
      }

      const campaign = await prisma.$transaction(async (tx) => {
        await tx.project.update({
          where: { id: projectId },
          data: {
            escrowBalanceUsdc: {
              decrement: body.budgetUsdc.toFixed(6),
            },
          },
        });

        return tx.campaign.create({
          data: {
            projectId,
            name: body.name,
            description: body.description,
            budgetUsdc: body.budgetUsdc.toFixed(6),
            remainingUsdc: body.budgetUsdc.toFixed(6),
            startsAt,
            endsAt,
            platformFeeBps: body.platformFeeBps,
            status: CampaignStatus.ACTIVE,
          },
        });
      });

      return reply.code(201).send({ campaign });
    } catch (error) {
      return reply.code(403).send({ message: error instanceof Error ? error.message : 'Forbidden' });
    }
  });

  app.post('/campaigns/:campaignId/quests', { preHandler: app.authenticate }, async (request, reply) => {
    const userId = request.authUser!.userId;
    const campaignId = (request.params as { campaignId: string }).campaignId;
    const body = parseBody(questSchema, request.body);

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        project: {
          include: {
            members: true,
          },
        },
      },
    });

    if (!campaign) {
      return reply.code(404).send({ message: 'Campaign not found' });
    }

    const membership = campaign.project.members.find((item) => item.userId === userId);
    if (!membership || membership.role === 'ANALYST') {
      return reply.code(403).send({ message: 'Insufficient project permissions' });
    }

    const quest = await prisma.quest.create({
      data: {
        campaignId,
        title: body.title,
        description: body.description,
        type: body.type,
        rewardUsdc: body.rewardUsdc.toFixed(6),
        maxCompletions: body.maxCompletions,
        minSybilScore: body.minSybilScore,
        accessTier: body.accessTier,
        requirements: body.requirements,
        status: QuestStatus.ACTIVE,
      },
    });

    return reply.code(201).send({ quest });
  });

  app.get('/projects/:projectId/analytics', { preHandler: app.authenticate }, async (request, reply) => {
    const userId = request.authUser!.userId;
    const projectId = (request.params as { projectId: string }).projectId;

    try {
      const membership = await ensureProjectAccess(userId, projectId);
      const campaignIds = membership.project ? (await prisma.campaign.findMany({ where: { projectId }, select: { id: true } })).map((item) => item.id) : [];
      const quests = await prisma.quest.findMany({
        where: { campaignId: { in: campaignIds } },
        select: { id: true, type: true, campaignId: true },
      });
      const questIds = quests.map((item) => item.id);
      const completions = await prisma.questCompletion.findMany({
        where: { questId: { in: questIds } },
        include: { user: true },
      });

      const verified = completions.filter((item) => item.status === 'VERIFIED');
      const byQuestType = quests.reduce<Record<string, number>>((acc, quest) => {
        acc[quest.type] = verified.filter((item) => item.questId === quest.id).length;
        return acc;
      }, {});

      const averageSybilScore = verified.length
        ? verified.reduce((sum, item) => sum + item.user.sybilScore, 0) / verified.length
        : 0;

      return {
        project: membership.project,
        totals: {
          campaigns: campaignIds.length,
          quests: quests.length,
          completions: completions.length,
          verifiedCompletions: verified.length,
          averageSybilScore,
        },
        byQuestType,
      };
    } catch (error) {
      return reply.code(403).send({ message: error instanceof Error ? error.message : 'Forbidden' });
    }
  });
};
