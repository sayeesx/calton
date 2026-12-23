import crypto from "crypto";
import { cookies } from "next/headers";
import { eq, and, gt, isNull } from "drizzle-orm";
import { adminDb, type RlsActor } from "@/db";
import {
  users,
  sessions,
  companyMembers,
  companies,
  emailVerificationTokens,
  passwordResetTokens,
} from "@/db/schema";

export const SESSION_COOKIE_NAME = "wezten_session";
const SESSION_TTL_DAYS = 14;

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  primaryRole: "supplier" | "buyer" | "admin";
  emailVerifiedAt: Date | null;
  companyId: string | null;
  companySlug: string | null;
  companyName: string | null;
  companyRole: "supplier" | "buyer" | "admin" | null;
  verificationStatus: "unverified" | "pending_review" | "verified" | "rejected" | "suspended" | null;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function createSession(
  userId: string,
  meta?: { ipAddress?: string | null; userAgent?: string | null }
): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await adminDb.insert(sessions).values({
    userId,
    tokenHash,
    ipAddress: meta?.ipAddress ?? null,
    userAgent: meta?.userAgent ?? null,
    expiresAt,
  });

  await adminDb
    .update(users)
    .set({ lastLoginAt: new Date() })
    .where(eq(users.id, userId));

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return rawToken;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    await adminDb.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  }
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const rows = await adminDb
    .select({
      sessionId: sessions.id,
      userId: users.id,
      email: users.email,
      fullName: users.fullName,
      primaryRole: users.primaryRole,
      emailVerifiedAt: users.emailVerifiedAt,
      isActive: users.isActive,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
    .limit(1);

  const row = rows[0];
  if (!row || !row.isActive) return null;

  const membership = await adminDb
    .select({
      companyId: companies.id,
      companySlug: companies.slug,
      companyName: companies.name,
      companyRole: companies.companyRole,
      verificationStatus: companies.verificationStatus,
    })
    .from(companyMembers)
    .innerJoin(companies, eq(companyMembers.companyId, companies.id))
    .where(eq(companyMembers.userId, row.userId))
    .limit(1);

  const comp = membership[0];
  return {
    id: row.userId,
    email: row.email,
    fullName: row.fullName,
    primaryRole: row.primaryRole,
    emailVerifiedAt: row.emailVerifiedAt,
    companyId: comp?.companyId ?? null,
    companySlug: comp?.companySlug ?? null,
    companyName: comp?.companyName ?? null,
    companyRole: comp?.companyRole ?? null,
    verificationStatus: comp?.verificationStatus ?? null,
  };
}

export function toRlsActor(user: AuthUser | null): RlsActor {
  if (!user) return { userId: null, role: "public", companyId: null };
  return {
    userId: user.id,
    role: user.primaryRole,
    companyId: user.companyId,
  };
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("Authentication required", 401);
  }
  return user;
}

export async function requireRole(
  allowed: Array<"supplier" | "buyer" | "admin">
): Promise<AuthUser> {
  const user = await requireUser();
  if (!allowed.includes(user.primaryRole)) {
    throw new AuthError("Insufficient permissions for this resource", 403);
  }
  return user;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function createEmailVerificationToken(userId: string): Promise<string> {
  const rawToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await adminDb.insert(emailVerificationTokens).values({ userId, tokenHash, expiresAt });
  return rawToken;
}

export async function verifyEmailToken(rawToken: string): Promise<boolean> {
  const tokenHash = hashToken(rawToken);
  const rows = await adminDb
    .select()
    .from(emailVerificationTokens)
    .where(
      and(
        eq(emailVerificationTokens.tokenHash, tokenHash),
        gt(emailVerificationTokens.expiresAt, new Date()),
        isNull(emailVerificationTokens.usedAt)
      )
    )
    .limit(1);

  const tok = rows[0];
  if (!tok) return false;

  await adminDb
    .update(emailVerificationTokens)
    .set({ usedAt: new Date() })
    .where(eq(emailVerificationTokens.id, tok.id));

  await adminDb
    .update(users)
    .set({ emailVerifiedAt: new Date(), updatedAt: new Date() })
    .where(eq(users.id, tok.userId));

  return true;
}

export async function createPasswordResetToken(userId: string): Promise<string> {
  const rawToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await adminDb.insert(passwordResetTokens).values({ userId, tokenHash, expiresAt });
  return rawToken;
}

export async function consumePasswordResetToken(
  rawToken: string,
  newPassword: string
): Promise<boolean> {
  const tokenHash = hashToken(rawToken);
  const rows = await adminDb
    .select()
    .from(passwordResetTokens)
    .where(
      and(
        eq(passwordResetTokens.tokenHash, tokenHash),
        gt(passwordResetTokens.expiresAt, new Date()),
        isNull(passwordResetTokens.usedAt)
      )
    )
    .limit(1);

  const tok = rows[0];
  if (!tok) return false;

  await adminDb
    .update(passwordResetTokens)
    .set({ usedAt: new Date() })
    .where(eq(passwordResetTokens.id, tok.id));

  await adminDb
    .update(users)
    .set({ passwordHash: hashPassword(newPassword), updatedAt: new Date() })
    .where(eq(users.id, tok.userId));

  // Invalidate existing sessions on password reset
  await adminDb.delete(sessions).where(eq(sessions.userId, tok.userId));
  return true;
}
