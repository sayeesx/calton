import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { adminDb } from "@/db";
import {
  users,
  userRoles,
  companies,
  companyMembers,
  supplierProfiles,
  buyerProfiles,
} from "@/db/schema";
import {
  hashPassword,
  createSession,
  createEmailVerificationToken,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logAuditEvent } from "@/lib/audit";
import { slugify } from "@/lib/utils";

const registerSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email().max(160),
  password: z.string().min(8).max(128),
  role: z.enum(["supplier", "buyer"]),
  companyName: z.string().min(2).max(160),
  countryCode: z.string().length(2),
  city: z.string().min(1).max(100).optional(),
  supplierType: z
    .enum(["exporter", "manufacturer", "processor", "producer", "fpo", "wholesaler"])
    .optional(),
  businessType: z.string().max(100).optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`register:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const normalizedEmail = data.email.toLowerCase().trim();

    const existing = await adminDb.query.users.findFirst({
      where: eq(users.email, normalizedEmail),
    });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this business email already exists." },
        { status: 409 }
      );
    }

    const baseSlug = slugify(data.companyName) || "company";
    let slug = baseSlug;
    const slugExists = await adminDb.query.companies.findFirst({
      where: eq(companies.slug, slug),
    });
    if (slugExists) {
      slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
    }

    const created = await adminDb.transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({
          email: normalizedEmail,
          fullName: data.fullName.trim(),
          passwordHash: hashPassword(data.password),
          primaryRole: data.role,
        })
        .returning();

      await tx.insert(userRoles).values({ userId: user.id, role: data.role });

      const [company] = await tx
        .insert(companies)
        .values({
          slug,
          name: data.companyName.trim(),
          companyRole: data.role,
          countryCode: data.countryCode.toUpperCase(),
          city: data.city?.trim() || null,
          businessEmail: normalizedEmail,
          contactPerson: data.fullName.trim(),
          verificationStatus: "unverified",
          isPublic: false,
          isSample: false,
        })
        .returning();

      await tx.insert(companyMembers).values({
        companyId: company.id,
        userId: user.id,
        memberRole: "owner",
      });

      if (data.role === "supplier") {
        await tx.insert(supplierProfiles).values({
          companyId: company.id,
          supplierType: data.supplierType || "exporter",
        });
      } else {
        await tx.insert(buyerProfiles).values({
          companyId: company.id,
          businessType: data.businessType || "Importer",
        });
      }

      return { user, company };
    });

    const verificationToken = await createEmailVerificationToken(created.user.id);
    await createSession(created.user.id, {
      ipAddress: ip,
      userAgent: request.headers.get("user-agent"),
    });

    await logAuditEvent({
      actorUserId: created.user.id,
      action: "auth.register",
      entityType: "user",
      entityId: created.user.id,
      metadata: { role: data.role, companyId: created.company.id },
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        user: {
          id: created.user.id,
          email: created.user.email,
          fullName: created.user.fullName,
          primaryRole: created.user.primaryRole,
        },
        company: {
          id: created.company.id,
          slug: created.company.slug,
          name: created.company.name,
        },
        // Returned in non-production for automated email verification testing
        ...(process.env.NODE_ENV !== "production" ? { verificationToken } : {}),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
