import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { sql } from "drizzle-orm";
import * as schema from "./schema";

export type AppDb = NodePgDatabase<typeof schema>;

declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __pgAdminPool: Pool | undefined;
}

function getPool(): Pool {
  if (!global.__pgPool) {
    global.__pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 15,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
  }
  return global.__pgPool;
}

function getAdminPool(): Pool {
  if (!global.__pgAdminPool) {
    global.__pgAdminPool = new Pool({
      connectionString: process.env.DATABASE_ADMIN_URL || process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
  }
  return global.__pgAdminPool;
}

export const db: AppDb = drizzle(getPool(), { schema });
export const adminDb: AppDb = drizzle(getAdminPool(), { schema });

export interface RlsActor {
  userId: string | null;
  role: "public" | "supplier" | "buyer" | "admin";
  companyId?: string | null;
}

/**
 * Executes a database callback inside a transaction with PostgreSQL RLS session variables set.
 * Because `DATABASE_URL` connects as the non-superuser `app_user` role, PostgreSQL enforces
 * all Row-Level Security policies against these transaction-scoped settings.
 */
export async function withRlsContext<T>(
  actor: RlsActor,
  callback: (tx: Parameters<Parameters<AppDb["transaction"]>[0]>[0]) => Promise<T>
): Promise<T> {
  return db.transaction(async (tx) => {
    const uid = actor.userId ?? "";
    const role = actor.role ?? "public";
    const cid = actor.companyId ?? "";
    await tx.execute(sql`SELECT set_config('app.current_user_id', ${uid}, true)`);
    await tx.execute(sql`SELECT set_config('app.current_user_role', ${role}, true)`);
    await tx.execute(sql`SELECT set_config('app.current_company_id', ${cid}, true)`);
    return callback(tx);
  });
}

export async function closePools() {
  if (global.__pgPool) {
    await global.__pgPool.end();
    global.__pgPool = undefined;
  }
  if (global.__pgAdminPool) {
    await global.__pgAdminPool.end();
    global.__pgAdminPool = undefined;
  }
}
