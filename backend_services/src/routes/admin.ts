import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/db';
import { parseBody } from '../lib/http';
import { approveCompletionManually, rejectCompletionManually } from '../lib/verification';
import { completeWithdrawal, refundWithdrawal } from '../lib/balances';
import { createNotification } from '../lib/notifications';

const projectReviewSchema = z.object({
  approved: z.boolean(),
  reviewNotes: z.string().optional(),
});

const completionReviewSchema = z.object({
  approved: z.boolean(),
  reason: z.string().optional(),
  fraud: z.boolean().optional(),
});

const withdrawalReviewSchema = z.object({
  approved: z.boolean(),
  reviewNote: z.string().optional(),
});

export const adminRoutes: FastifyPluginAsync = async (app) => {
  app.get('/admin/projects/pending', { preHandler: app.authorize(['ADMIN']) }, async () => {
    const applications = await prisma.projectApplication.findMany({
      where: {
        status: { in: ['SUBMITTED', 'UNDER_REVIEW'] },
      },
      include: {
        applicant: {
          select: {
            id: true,
            email: true,
            displayName: true,
          },
        },
        project: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    return { applications };
  });

  app.post('/admin/projects/:projectId/review', { preHandler: app.authorize(['ADMIN']) }, async (request, reply) => {
    const reviewerId = request.authUser!.userId;
    const projectId = (request.params as { projectId: string }).projectId;
    const body = parseBody(projectReviewSchema, request.body);

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        application: true,
        members: true,
      },
    });

    if (!project || !project.application) {
      return reply.code(404).send({ message: 'Project not found' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.projectApplication.update({
        where: { id: project.applicationId! },
        data: {
          status: body.approved ? 'APPROVED' : 'REJECTED',
          reviewNotes: body.reviewNotes,
          reviewedAt: new Date(),
        },
      });

      const nextProject = await tx.project.update({
        where: { id: projectId },
        data: {
          verificationStatus: body.approved ? 'VERIFIED' : 'REJECTED',
          kycStatus: body.approved ? 'VERIFIED' : 'REJECTED',
          approvedAt: body.approved ? new Date() : null,
        },
      });

      const owner = await tx.projectMember.findFirst({
        where: {
          projectId,
          role: 'OWNER',
        },
      });

      if (owner) {
        await createNotification(
          tx as any,
          owner.userId,
          'PROJECT_APPROVED',
          body.approved ? 'Project approved' : 'Project rejected',
          body.approved ? 'Your project has been approved and can now create campaigns.' : 'Your project application was rejected.',
          { projectId, reviewerId },
        );
      }

      return nextProject;
    });

    return { project: updated };
  });

  app.get('/admin/completions/pending', { preHandler: app.authorize(['ADMIN']) }, async () => {
    const completions = await prisma.questCompletion.findMany({
      where: { status: 'PENDING_REVIEW' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            displayName: true,
            sybilScore: true,
          },
        },
        quest: {
          select: {
            id: true,
            title: true,
            type: true,
          },
        },
      },
      orderBy: { submittedAt: 'asc' },
    });

    return { completions };
  });

  app.post('/admin/completions/:completionId/review', { preHandler: app.authorize(['ADMIN']) }, async (request, reply) => {
    const reviewerId = request.authUser!.userId;
    const completionId = (request.params as { completionId: string }).completionId;
    const body = parseBody(completionReviewSchema, request.body);

    const completion = await prisma.questCompletion.findUnique({ where: { id: completionId } });
    if (!completion) {
      return reply.code(404).send({ message: 'Completion not found' });
    }

    const result = await prisma.$transaction(async (tx) => {
      if (body.approved) {
        return approveCompletionManually(tx, completionId, reviewerId);
      }

      const rejected = await rejectCompletionManually(tx, {
        completionId,
        reviewerUserId: reviewerId,
        reason: body.reason ?? 'Rejected in manual review',
        fraud: body.fraud,
      });

      await createNotification(
        tx as any,
        completion.userId,
        'QUEST_REJECTED',
        'Quest rejected in review',
        body.reason ?? 'Your quest submission was rejected during manual review.',
        { completionId },
      );

      return rejected;
    });

    return { completion: result };
  });

  app.get('/admin/withdrawals', { preHandler: app.authorize(['ADMIN']) }, async () => {
    const withdrawals = await prisma.withdrawalRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            displayName: true,
            kycStatus: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return { withdrawals };
  });

  app.post('/admin/withdrawals/:withdrawalId/review', { preHandler: app.authorize(['ADMIN']) }, async (request, reply) => {
    const reviewerId = request.authUser!.userId;
    const withdrawalId = (request.params as { withdrawalId: string }).withdrawalId;
    const body = parseBody(withdrawalReviewSchema, request.body);

    const withdrawal = await prisma.withdrawalRequest.findUnique({ where: { id: withdrawalId } });
    if (!withdrawal) {
      return reply.code(404).send({ message: 'Withdrawal not found' });
    }

    const result = await prisma.$transaction(async (tx) => {
      if (body.approved) {
        await completeWithdrawal(tx, {
          userId: withdrawal.userId,
          amount: Number(withdrawal.amountUsdc),
          ledgerEntryId: withdrawal.ledgerEntryId,
        });

        const completed = await tx.withdrawalRequest.update({
          where: { id: withdrawalId },
          data: {
            status: 'COMPLETED',
            reviewedById: reviewerId,
            reviewNote: body.reviewNote,
            processedAt: new Date(),
          },
        });

        await createNotification(
          tx as any,
          withdrawal.userId,
          'WITHDRAWAL_COMPLETED',
          'Withdrawal completed',
          `Your withdrawal of ${Number(withdrawal.amountUsdc).toFixed(2)} USDC was approved and completed.`,
          { withdrawalId },
        );

        return completed;
      }

      await refundWithdrawal(tx, {
        userId: withdrawal.userId,
        amount: Number(withdrawal.amountUsdc),
        ledgerEntryId: withdrawal.ledgerEntryId,
        reason: body.reviewNote,
      });

      const rejected = await tx.withdrawalRequest.update({
        where: { id: withdrawalId },
        data: {
          status: 'REJECTED',
          reviewedById: reviewerId,
          reviewNote: body.reviewNote,
          processedAt: new Date(),
        },
      });

      await createNotification(
        tx as any,
        withdrawal.userId,
        'WITHDRAWAL_REJECTED',
        'Withdrawal rejected',
        body.reviewNote ?? 'Your withdrawal request was rejected and the locked amount has been returned to your balance.',
        { withdrawalId },
      );

      return rejected;
    });

    return { withdrawal: result };
  });
};
