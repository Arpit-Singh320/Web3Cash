import { GlobalRole } from '@prisma/client';
import { env } from './config/env';
import { prisma } from './lib/db';
import { hashPassword } from './lib/auth';
import { generateUniqueReferralCode } from './lib/unique';

export const bootstrapAdmin = async () => {
  const existingAdmin = await prisma.user.findUnique({ where: { email: env.ADMIN_EMAIL } });

  if (existingAdmin) {
    return existingAdmin;
  }

  const referralCode = await generateUniqueReferralCode(prisma);
  const admin = await prisma.user.create({
    data: {
      email: env.ADMIN_EMAIL,
      passwordHash: await hashPassword(env.ADMIN_PASSWORD),
      displayName: 'Web3Cash Admin',
      role: GlobalRole.ADMIN,
      emailVerifiedAt: new Date(),
      referralCode,
      sybilScore: 100,
      sybilTier: 'TRUSTED',
      kycStatus: 'VERIFIED',
    },
  });

  await prisma.userBalance.create({
    data: {
      userId: admin.id,
    },
  });

  return admin;
};
