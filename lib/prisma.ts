import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const globalDb = globalThis as typeof globalThis & { db?: PrismaClient };

export function database() {
  // Na Vercel (Prisma Postgres), o pooler evita esgotar conexões nas funções serverless.
  const connectionString = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL não configurada");
  return (globalDb.db ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5000 }),
  }));
}
