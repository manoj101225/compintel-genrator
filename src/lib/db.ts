import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client';

let prismaClientSingleton = (): PrismaClient => {
  const dbUrl = process.env.DATABASE_URL || 'file:./prisma/dev.db';

  if (dbUrl.startsWith('postgresql://') || dbUrl.startsWith('postgres://')) {
    // PostgreSQL Adapter
    const { PrismaPg } = require('@prisma/adapter-pg');
    const { Pool } = require('pg');
    
    console.log('[Prisma 7] Connecting using PostgreSQL Driver Adapter');
    const pool = new Pool({
      connectionString: dbUrl,
    });
    const adapter = new PrismaPg(pool);
    return new PrismaClient({ adapter });
  } else {
    // SQLite Adapter
    const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
    
    console.log('[Prisma 7] Connecting using SQLite Driver Adapter');
    const adapter = new PrismaBetterSqlite3({ url: dbUrl });
    return new PrismaClient({ adapter });
  }
};

declare global {
  var prisma: undefined | PrismaClient;
}

export const prisma = globalThis.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma;
}
