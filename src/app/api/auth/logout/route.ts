import { NextResponse } from "next/server";
import { destroySession, getCurrentUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  await destroySession();
  if (user) {
    await logAuditEvent({
      actorUserId: user.id,
      action: "auth.logout",
      entityType: "user",
      entityId: user.id,
      ipAddress: getClientIp(request),
    });
  }
  return NextResponse.json({ ok: true });
}
