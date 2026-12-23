import "dotenv/config";
import fs from "fs";
import path from "path";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

async function runMigrations() {
  const adminUrl = process.env.DATABASE_ADMIN_URL || process.env.DATABASE_URL;
  if (!adminUrl) {
    throw new Error("DATABASE_ADMIN_URL or DATABASE_URL must be set.");
  }

  const pool = new Pool({ connectionString: adminUrl });
  const db = drizzle(pool);

  try {
    console.log("Applying Drizzle schema migrations...");
    await migrate(db, { migrationsFolder: path.resolve(process.cwd(), "src/db/migrations") });
    console.log("Schema migrations applied.");

    console.log("Applying PostgreSQL Row-Level Security (RLS) policies...");
    const rlsSql = fs.readFileSync(path.resolve(process.cwd(), "src/db/rls.sql"), "utf-8");
    await pool.query(rlsSql);
    console.log("RLS policies and app_user role configured successfully.");
  } finally {
    await pool.end();
  }
}

runMigrations().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
