import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyEmailToken } from "@/lib/auth";

const verifySchema = z.object({ token: z.string().min(10) });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid verification token" }, { status: 400 });
  }
  const ok = await verifyEmailToken(parsed.data.token);
  if (!ok) {
    return NextResponse.json({ error: "Token is invalid or expired" }, { status: 400 });
  }
  return NextResponse.json({ verified: true });
}
