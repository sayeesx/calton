import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { withRlsContext } from "@/db";
import {
  enquiries,
  conversations,
  conversationParticipants,
  messages,
  companies,
} from "@/db/schema";
import { requireUser, requireRole, toRlsActor, AuthError } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logAuditEvent } from "@/lib/audit";

const createEnquirySchema = z.object({
  supplierCompanyId: z.string().uuid(),
  productId: z.string().uuid().optional(),
  subject: z.string().min(3).max(200),
  requestedQuantity: z.string().max(100).optional(),
  destinationCountry: z.string().max(10).optional(),
  message: z.string().min(10).max(4000),
});

export async function GET() {
  try {
    const user = await requireUser();
    const rows = await withRlsContext(toRlsActor(user), async (tx) =>
      tx
        .select({
          enquiry: enquiries,
          buyerName: companies.name,
        })
        .from(enquiries)
        .innerJoin(companies, eq(enquiries.buyerCompanyId, companies.id))
        .orderBy(desc(enquiries.createdAt))
        .limit(100)
    );

    return NextResponse.json({
      enquiries: rows.map((r) => ({ ...r.enquiry, buyerName: r.buyerName })),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load enquiries" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole(["buyer", "admin"]);
    if (!user.companyId) {
      return NextResponse.json({ error: "Buyer company profile required" }, { status: 400 });
    }

    const rl = checkRateLimit(`enquiry:${user.id}:${getClientIp(request)}`, 20, 60 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many enquiries sent. Please wait." }, { status: 429 });
    }

    const body = await request.json();
    const parsed = createEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const d = parsed.data;
    const created = await withRlsContext(toRlsActor(user), async (tx) => {
      const [conv] = await tx
        .insert(conversations)
        .values({
          subject: d.subject.trim(),
          contextType: d.productId ? "product" : "general",
          productId: d.productId ?? null,
          buyerCompanyId: user.companyId!,
          supplierCompanyId: d.supplierCompanyId,
          lastMessageAt: new Date(),
        })
        .returning();

      await tx.insert(conversationParticipants).values({
        conversationId: conv.id,
        userId: user.id,
        companyId: user.companyId!,
        lastReadAt: new Date(),
      });

      await tx.insert(messages).values({
        conversationId: conv.id,
        senderUserId: user.id,
        body: d.message.trim(),
      });

      const [enq] = await tx
        .insert(enquiries)
        .values({
          buyerCompanyId: user.companyId!,
          supplierCompanyId: d.supplierCompanyId,
          productId: d.productId ?? null,
          conversationId: conv.id,
          subject: d.subject.trim(),
          requestedQuantity: d.requestedQuantity?.trim() || null,
          destinationCountry: d.destinationCountry?.toUpperCase() || null,
          message: d.message.trim(),
          status: "open",
        })
        .returning();

      return { enquiry: enq, conversation: conv };
    });

    await logAuditEvent({
      actorUserId: user.id,
      action: "enquiry.created",
      entityType: "enquiry",
      entityId: created.enquiry.id,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("POST /api/enquiries error:", err);
    return NextResponse.json({ error: "Failed to submit enquiry" }, { status: 500 });
  }
}
