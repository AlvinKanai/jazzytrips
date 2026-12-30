import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { dbUrl } from "./db-url";
import { PrismaClient } from "./generated/prisma/client";

const g = globalThis as unknown as { db?: PrismaClient };

function connect() {
  const connectionString = dbUrl();
  if (!connectionString) throw new Error("DATABASE_URL is not set. See README.md.");
  // Few connections per server, because Vercel runs many small servers; Neon's pooler shares them out.
  // The wait is generous because Neon sleeps when nobody visits and takes a moment to wake.
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 3, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 15_000 }) });
}

export const db = (g.db ??= connect());
