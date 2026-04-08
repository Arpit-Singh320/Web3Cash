import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/db';
import { parseBody } from '../lib/http';
import { hashPassword, verifyPassword } from '../lib/auth';
import { generateUniqueReferralCode } from '../lib/unique';
import { attachReferralLineage } from '../lib/referrals';
import { refreshUserSybilScore } from '../lib/users';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(2).max(120).optional(),
  referralCode: z.string().trim().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post('/auth/register', async (request, reply) => {
    const body = parseBody(registerSchema, request.body);
    const existing = await prisma.user.findUnique({ where: { email: body.email } });

    if (existing) {
      return reply.code(409).send({ message: 'Email already registered' });
    }

    const user = await prisma.$transaction(async (tx) => {
      const referralCode = await generateUniqueReferralCode(prisma);
      const createdUser = await tx.user.create({
        data: {
          email: body.email,
          passwordHash: await hashPassword(body.password),
          displayName: body.displayName,
          emailVerifiedAt: new Date(),
          referralCode,
          lastActiveAt: new Date(),
        },
      });

      await tx.userBalance.create({
        data: {
          userId: createdUser.id,
        },
      });

      await attachReferralLineage(tx, createdUser.id, body.referralCode);
      await refreshUserSybilScore(tx, createdUser.id);

      return tx.user.findUniqueOrThrow({ where: { id: createdUser.id } });
    });

    const token = await app.jwt.sign({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return reply.code(201).send({
      token,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        referralCode: user.referralCode,
        sybilScore: user.sybilScore,
        sybilTier: user.sybilTier,
        kycStatus: user.kycStatus,
      },
    });
  });

  app.post('/auth/login', async (request, reply) => {
    const body = parseBody(loginSchema, request.body);
    const user = await prisma.user.findUnique({ where: { email: body.email } });

    if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
      return reply.code(401).send({ message: 'Invalid email or password' });
    }

    if (user.status !== 'ACTIVE') {
      return reply.code(403).send({ message: 'Account is not active' });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() },
    });

    const token = await app.jwt.sign({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        referralCode: user.referralCode,
        sybilScore: user.sybilScore,
        sybilTier: user.sybilTier,
        kycStatus: user.kycStatus,
      },
    };
  });
};
