import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma_v6_2: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma_v6_2 ??
  new PrismaClient({
    log: ['error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma_v6_2 = prisma;

export default prisma;
