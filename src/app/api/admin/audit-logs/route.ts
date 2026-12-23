import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { auditLogs } from "@/db/schema";
import { requireRole, toRlsActor, AuthError } from "@/lib/auth";

export async function GET() {
  try {
    const admin = await requireRole(["admin"]);
    const logs = await withRlsContext(toRlsActor(admin), async (tx) =>
      tx.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(100)
    );
    return NextResponse.json({ logs });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load audit logs" }, { status: 500 });
  }
}
