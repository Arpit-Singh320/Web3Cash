import { NotificationType, Prisma, PrismaClient } from '@prisma/client';

export const createNotification = async (
  prisma: PrismaClient | Prisma.TransactionClient,
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
  data?: unknown,
) =>
  prisma.notification.create({
    data: {
      userId,
      type,
      title,
      body,
      data: data === undefined ? undefined : (data as Prisma.InputJsonValue),
    },
  });
