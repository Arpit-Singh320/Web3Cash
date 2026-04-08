import { GlobalRole } from '@prisma/client';
import { env } from '../src/config/env';
import { prisma } from '../src/lib/db';
import { hashPassword } from '../src/lib/auth';
import { generateUniqueReferralCode } from '../src/lib/unique';

const main = async () => {
  const existingAdmin = await prisma.user.findUnique({ where: { email: env.ADMIN_EMAIL } });

  if (!existingAdmin) {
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
  }
};

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
