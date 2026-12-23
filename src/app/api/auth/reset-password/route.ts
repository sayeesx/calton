import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { adminDb } from "@/db";
import { users } from "@/db/schema";
import { createPasswordResetToken, consumePasswordResetToken } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const requestResetSchema = z.object({ email: z.string().email() });
const confirmResetSchema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`pwreset:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (body && typeof body.token === "string") {
    const parsed = confirmResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reset payload" }, { status: 400 });
    }
    const ok = await consumePasswordResetToken(parsed.data.token, parsed.data.newPassword);
    if (!ok) {
      return NextResponse.json({ error: "Reset token is invalid or expired" }, { status: 400 });
    }
    return NextResponse.json({ reset: true });
  }

  const parsed = requestResetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  }

  const user = await adminDb.query.users.findFirst({
    where: eq(users.email, parsed.data.email.toLowerCase().trim()),
  });
  let devToken: string | undefined;
  if (user) {
    devToken = await createPasswordResetToken(user.id);
  }
  return NextResponse.json({
    ok: true,
    message: "If an account exists for that email, reset instructions have been issued.",
    ...(process.env.NODE_ENV !== "production" && devToken ? { resetToken: devToken } : {}),
  });
}
