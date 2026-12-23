import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and, ne } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { quotations, rfqs } from "@/db/schema";
import { requireUser, toRlsActor, AuthError } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";

const patchQuotationSchema = z.object({
  action: z.enum(["revise", "withdraw", "accept", "reject", "request_clarification"]),
  unitPrice: z.coerce.number().positive().optional(),
  offeredQuantity: z.coerce.number().positive().optional(),
  notes: z.string().max(2000).optional(),
  buyerFeedback: z.string().max(2000).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchQuotationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid quotation action" }, { status: 400 });
    }

    const { action, unitPrice, offeredQuantity, notes, buyerFeedback } = parsed.data;

    // Atomic transaction to prevent inconsistent quotation & RFQ states
    const result = await withRlsContext(toRlsActor(user), async (tx) => {
      const [quote] = await tx.select().from(quotations).where(eq(quotations.id, id)).limit(1);
      if (!quote) throw new Error("Quotation not found or access denied");

      const [rfq] = await tx.select().from(rfqs).where(eq(rfqs.id, quote.rfqId)).limit(1);
      if (!rfq) throw new Error("Parent RFQ not found");

      if (action === "revise" || action === "withdraw") {
        if (user.primaryRole !== "admin" && quote.supplierCompanyId !== user.companyId) {
          throw new AuthError("Only the submitting supplier can revise or withdraw a quotation", 403);
        }
        if (["accepted", "rejected", "withdrawn"].includes(quote.status)) {
          throw new Error(`Cannot ${action} a quotation in '${quote.status}' status`);
        }

        const [updated] = await tx
          .update(quotations)
          .set({
            status: action === "withdraw" ? "withdrawn" : "revised",
            unitPrice: unitPrice != null ? String(unitPrice) : quote.unitPrice,
            offeredQuantity: offeredQuantity != null ? String(offeredQuantity) : quote.offeredQuantity,
            notes: notes ?? quote.notes,
            revisionNumber: action === "revise" ? quote.revisionNumber + 1 : quote.revisionNumber,
            updatedAt: new Date(),
          })
          .where(eq(quotations.id, quote.id))
          .returning();

        return updated;
      }

      // Buyer actions: accept, reject, request_clarification
      if (user.primaryRole !== "admin" && rfq.buyerCompanyId !== user.companyId) {
        throw new AuthError("Only the RFQ owner can evaluate quotations", 403);
      }

      if (action === "accept") {
        if (rfq.status === "accepted" || rfq.status === "closed") {
          throw new Error("This RFQ already has an accepted quotation or is closed");
        }
        const [acceptedQuote] = await tx
          .update(quotations)
          .set({
            status: "accepted",
            buyerFeedback: buyerFeedback ?? null,
            updatedAt: new Date(),
          })
          .where(eq(quotations.id, quote.id))
          .returning();

        // Atomically reject other competing quotations on this RFQ
        await tx
          .update(quotations)
          .set({ status: "rejected", updatedAt: new Date() })
          .where(and(eq(quotations.rfqId, rfq.id), ne(quotations.id, quote.id)));

        await tx
          .update(rfqs)
          .set({
            status: "accepted",
            acceptedQuotationId: quote.id,
            updatedAt: new Date(),
          })
          .where(eq(rfqs.id, rfq.id));

        return acceptedQuote;
      }

      if (action === "reject") {
        const [rejectedQuote] = await tx
          .update(quotations)
          .set({
            status: "rejected",
            buyerFeedback: buyerFeedback ?? null,
            updatedAt: new Date(),
          })
          .where(eq(quotations.id, quote.id))
          .returning();
        return rejectedQuote;
      }

      // request_clarification
      const [clarifQuote] = await tx
        .update(quotations)
        .set({
          status: "clarification_requested",
          buyerFeedback: buyerFeedback ?? null,
          updatedAt: new Date(),
        })
        .where(eq(quotations.id, quote.id))
        .returning();

      await tx
        .update(rfqs)
        .set({ status: "negotiating", updatedAt: new Date() })
        .where(eq(rfqs.id, rfq.id));

      return clarifQuote;
    });

    await logAuditEvent({
      actorUserId: user.id,
      action: `quotation.${action}`,
      entityType: "quotation",
      entityId: result.id,
      metadata: { rfqId: result.rfqId, status: result.status },
    });

    return NextResponse.json({ quotation: result });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const msg = err instanceof Error ? err.message : "Failed to update quotation";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
