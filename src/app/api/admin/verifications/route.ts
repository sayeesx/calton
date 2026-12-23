import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { withRlsContext } from "@/db";
import {
  companies,
  companyVerifications,
  verificationDocuments,
  supplierProfiles,
} from "@/db/schema";
import { requireRole, toRlsActor, AuthError } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";

const reviewSchema = z.object({
  companyId: z.string().uuid(),
  decision: z.enum(["verified", "rejected", "suspended"]),
  reviewNotes: z.string().max(1000).optional(),
});

export async function GET() {
  try {
    const admin = await requireRole(["admin"]);
    const rows = await withRlsContext(toRlsActor(admin), async (tx) => {
      const comps = await tx
        .select({
          company: companies,
          supplierProfile: supplierProfiles,
        })
        .from(companies)
        .leftJoin(supplierProfiles, eq(supplierProfiles.companyId, companies.id))
        .orderBy(desc(companies.updatedAt))
        .limit(100);

      const docs = await tx.select().from(verificationDocuments);
      const docMap = new Map<string, typeof docs>();
      for (const d of docs) {
        const list = docMap.get(d.companyId) || [];
        list.push(d);
        docMap.set(d.companyId, list);
      }

      return comps.map((c) => ({
        ...c.company,
        supplierProfile: c.supplierProfile,
        documents: docMap.get(c.company.id) || [],
      }));
    });

    return NextResponse.json({ companies: rows });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load verifications" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification decision" }, { status: 400 });
    }

    const { companyId, decision, reviewNotes } = parsed.data;

    const updated = await withRlsContext(toRlsActor(admin), async (tx) => {
      const [comp] = await tx
        .select()
        .from(companies)
        .where(eq(companies.id, companyId))
        .limit(1);
      if (!comp) return null;

      const isPublic = decision === "verified" && comp.companyRole === "supplier";

      const [updatedComp] = await tx
        .update(companies)
        .set({
          verificationStatus: decision,
          isPublic,
          updatedAt: new Date(),
        })
        .where(eq(companies.id, companyId))
        .returning();

      if (decision === "verified") {
        await tx
          .update(verificationDocuments)
          .set({ verifiedByAdmin: true })
          .where(eq(verificationDocuments.companyId, companyId));
      }

      await tx.insert(companyVerifications).values({
        companyId,
        status: decision,
        reviewedBy: admin.id,
        reviewNotes: reviewNotes?.trim() || null,
        reviewedAt: new Date(),
      });

      return updatedComp;
    });

    if (!updated) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    await logAuditEvent({
      actorUserId: admin.id,
      action: `admin.company_${decision}`,
      entityType: "company",
      entityId: companyId,
      metadata: { decision, reviewNotes },
    });

    return NextResponse.json({ company: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to review verification" }, { status: 500 });
  }
}
