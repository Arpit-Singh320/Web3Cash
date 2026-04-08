import { NotificationType, PrismaClient } from '@prisma/client';

export const createNotification = async (
  prisma: PrismaClient,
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
      data: data === undefined ? undefined : (data as object),
    },
  });
