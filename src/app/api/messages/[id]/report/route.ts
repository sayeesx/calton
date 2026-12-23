import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { adminDb } from "@/db";
import { messageReports, messages } from "@/db/schema";
import { requireUser, AuthError } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";

const reportSchema = z.object({
  reason: z.string().min(5).max(500),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Report reason is required" }, { status: 400 });
    }

    const [report] = await adminDb
      .insert(messageReports)
      .values({
        messageId: id,
        reportedByUserId: user.id,
        reason: parsed.data.reason.trim(),
      })
      .returning();

    await adminDb.update(messages).set({ isFlagged: true }).where(eq(messages.id, id));

    await logAuditEvent({
      actorUserId: user.id,
      action: "message.reported",
      entityType: "message",
      entityId: id,
      metadata: { reason: parsed.data.reason.trim() },
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to report message" }, { status: 500 });
  }
}
