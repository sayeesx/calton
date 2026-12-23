import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { rfqs, quotations, companies } from "@/db/schema";
import { requireUser, toRlsActor, AuthError } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";

const patchRfqSchema = z.object({
  status: z.enum(["draft", "published", "open", "negotiating", "closed", "expired"]),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    const data = await withRlsContext(toRlsActor(user), async (tx) => {
      const [rfq] = await tx.select().from(rfqs).where(eq(rfqs.id, id)).limit(1);
      if (!rfq) return null;

      const quotes = await tx
        .select({
          quotation: quotations,
          supplierName: companies.name,
          supplierSlug: companies.slug,
          supplierCountry: companies.countryCode,
          supplierVerification: companies.verificationStatus,
        })
        .from(quotations)
        .innerJoin(companies, eq(quotations.supplierCompanyId, companies.id))
        .where(eq(quotations.rfqId, rfq.id))
        .orderBy(desc(quotations.updatedAt));

      return {
        rfq,
        quotations: quotes.map((q) => ({
          ...q.quotation,
          supplierName: q.supplierName,
          supplierSlug: q.supplierSlug,
          supplierCountry: q.supplierCountry,
          supplierVerification: q.supplierVerification,
        })),
      };
    });

    if (!data) return NextResponse.json({ error: "RFQ not found" }, { status: 404 });
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load RFQ" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchRfqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updated = await withRlsContext(toRlsActor(user), async (tx) => {
      const [row] = await tx
        .update(rfqs)
        .set({ status: parsed.data.status, updatedAt: new Date() })
        .where(eq(rfqs.id, id))
        .returning();
      return row ?? null;
    });

    if (!updated) return NextResponse.json({ error: "RFQ not found or access denied" }, { status: 404 });

    await logAuditEvent({
      actorUserId: user.id,
      action: "rfq.status_updated",
      entityType: "rfq",
      entityId: updated.id,
      metadata: { status: updated.status },
    });

    return NextResponse.json({ rfq: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update RFQ" }, { status: 500 });
  }
}
