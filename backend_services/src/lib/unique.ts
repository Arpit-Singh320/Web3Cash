import { Prisma, PrismaClient } from '@prisma/client';
import { randomCode, slugify } from './codes';

export const generateUniqueReferralCode = async (prisma: PrismaClient | Prisma.TransactionClient): Promise<string> => {
  while (true) {
    const referralCode = randomCode('W3C-');
    const existing = await prisma.user.findUnique({ where: { referralCode } });

    if (!existing) {
      return referralCode;
    }
  }
};

export const generateUniqueSlug = async (prisma: PrismaClient | Prisma.TransactionClient, value: string): Promise<string> => {
  const base = slugify(value) || 'project';
  let candidate = base;
  let suffix = 1;

  while (true) {
    const existing = await prisma.project.findUnique({ where: { slug: candidate } });

    if (!existing) {
      return candidate;
    }

    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
};
