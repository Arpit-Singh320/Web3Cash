import { FastifyPluginAsync } from 'fastify';
import { CompletionStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/db';
import { parseBody } from '../lib/http';
import { getActiveSubscriptionTier } from '../lib/users';
import { tierAtLeast } from '../lib/subscriptions';
import { verifyCompletionSubmission } from '../lib/verification';

const submitCompletionSchema = z.object({
  evidence: z.record(z.string(), z.any()).default({}),
});

export const questRoutes: FastifyPluginAsync = async (app) => {
  app.get('/quests', async (request) => {
    const query = request.query as { projectId?: string; type?: string };
    const quests = await prisma.quest.findMany({
      where: {
        status: 'ACTIVE',
        campaign: {
          status: 'ACTIVE',
          startsAt: { lte: new Date() },
          endsAt: { gte: new Date() },
          ...(query.projectId ? { projectId: query.projectId } : {}),
        },
        ...(query.type ? { type: query.type as any } : {}),
      },
      include: {
        campaign: {
          select: {
            id: true,
            name: true,
            project: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { quests };
  });

  app.get('/quests/:questId', async (request, reply) => {
    const questId = (request.params as { questId: string }).questId;
    const quest = await prisma.quest.findUnique({
      where: { id: questId },
      include: {
        campaign: {
          include: {
            project: true,
          },
        },
      },
    });

    if (!quest) {
      return reply.code(404).send({ message: 'Quest not found' });
    }

    return { quest };
  });

  app.post('/quests/:questId/submit', { preHandler: app.authenticate }, async (request, reply) => {
    const userId = request.authUser!.userId;
    const questId = (request.params as { questId: string }).questId;
    const body = parseBody(submitCompletionSchema, request.body);

    const [quest, existing] = await Promise.all([
      prisma.quest.findUnique({
        where: { id: questId },
        include: {
          campaign: true,
        },
      }),
      prisma.questCompletion.findUnique({
        where: {
          questId_userId: {
            questId,
            userId,
          },
        },
      }),
    ]);

    if (!quest) {
      return reply.code(404).send({ message: 'Quest not found' });
    }

    if (existing) {
      return reply.code(409).send({ message: 'Quest already submitted by user' });
    }

    if (quest.status !== 'ACTIVE' || quest.campaign.status !== 'ACTIVE') {
      return reply.code(400).send({ message: 'Quest is not active' });
    }

    if (quest.currentCompletions >= quest.maxCompletions) {
      return reply.code(400).send({ message: 'Quest completion limit reached' });
    }

    const tier = await getActiveSubscriptionTier(prisma, userId);
    if (!tierAtLeast(tier, quest.accessTier)) {
      return reply.code(403).send({ message: 'Subscription tier required for this quest' });
    }

    const completion = await prisma.$transaction(async (tx) => {
      const created = await tx.questCompletion.create({
        data: {
          questId,
          userId,
          status: CompletionStatus.SUBMITTED,
          evidence: body.evidence,
        },
      });

      return verifyCompletionSubmission(tx, { completionId: created.id });
    });

    return reply.code(201).send({ completion });
  });
};
