import { PrismaClient } from '@prisma/client';

// Single shared client (avoids exhausting connections on hot reload).
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.__prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.__prisma = prisma;

function databaseTarget() {
  try {
    const url = new URL(process.env.DATABASE_URL);
    return `${url.hostname}:${url.port || 3306}${url.pathname}`;
  } catch {
    return 'the configured database';
  }
}

export async function connectDatabase() {
  if (!process.env.DATABASE_URL) {
    console.warn('[db] DATABASE_URL is not set - database routes will fail');
    return;
  }

  const target = databaseTarget();
  const startedAt = Date.now();
  console.log(`[db] Connecting to TiDB Cloud at ${target}...`);

  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    console.log(`[db] Connected to TiDB Cloud at ${target} in ${Date.now() - startedAt}ms`);
  } catch (error) {
    console.error(`[db] Failed to connect to TiDB Cloud at ${target}: ${error.message}`);
    throw error;
  }
}
