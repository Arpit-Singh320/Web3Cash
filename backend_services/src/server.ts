import { env } from './config/env';
import { bootstrapAdmin } from './bootstrap';
import { buildApp } from './app';
import { prisma } from './lib/db';

const start = async () => {
  await bootstrapAdmin();
  const app = await buildApp();

  try {
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

start();

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
