import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { conversations, conversationParticipants, messages, companies } from "@/db/schema";
import { requireUser, toRlsActor, AuthError } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const createConvSchema = z.object({
  subject: z.string().min(3).max(200),
  contextType: z.enum(["product", "rfq", "quotation", "general"]).default("general"),
  productId: z.string().uuid().optional(),
  rfqId: z.string().uuid().optional(),
  quotationId: z.string().uuid().optional(),
  buyerCompanyId: z.string().uuid(),
  supplierCompanyId: z.string().uuid(),
  initialMessage: z.string().min(2).max(4000),
});

export async function GET() {
  try {
    const user = await requireUser();
    const rows = await withRlsContext(toRlsActor(user), async (tx) => {
      const convs = await tx
        .select()
        .from(conversations)
        .orderBy(desc(conversations.lastMessageAt))
        .limit(50);

      const results = [];
      for (const c of convs) {
        const [buyer] = await tx
          .select({ name: companies.name })
          .from(companies)
          .where(eq(companies.id, c.buyerCompanyId))
          .limit(1);
        const [supplier] = await tx
          .select({ name: companies.name })
          .from(companies)
          .where(eq(companies.id, c.supplierCompanyId))
          .limit(1);
        const [lastMsg] = await tx
          .select({ body: messages.body, createdAt: messages.createdAt })
          .from(messages)
          .where(eq(messages.conversationId, c.id))
          .orderBy(desc(messages.createdAt))
          .limit(1);

        results.push({
          ...c,
          buyerCompanyName: buyer?.name ?? "Buyer",
          supplierCompanyName: supplier?.name ?? "Supplier",
          lastMessagePreview: lastMsg?.body?.slice(0, 120) ?? "",
        });
      }
      return results;
    });

    return NextResponse.json({ conversations: rows });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load conversations" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (!user.companyId) {
      return NextResponse.json({ error: "Company profile required" }, { status: 400 });
    }

    const rl = checkRateLimit(`conv:${user.id}:${getClientIp(request)}`, 20, 60 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const body = await request.json();
    const parsed = createConvSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const d = parsed.data;
    if (
      user.primaryRole !== "admin" &&
      user.companyId !== d.buyerCompanyId &&
      user.companyId !== d.supplierCompanyId
    ) {
      return NextResponse.json({ error: "Not authorized for this conversation" }, { status: 403 });
    }

    const created = await withRlsContext(toRlsActor(user), async (tx) => {
      const [conv] = await tx
        .insert(conversations)
        .values({
          subject: d.subject.trim(),
          contextType: d.contextType,
          productId: d.productId ?? null,
          rfqId: d.rfqId ?? null,
          quotationId: d.quotationId ?? null,
          buyerCompanyId: d.buyerCompanyId,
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

      const [msg] = await tx
        .insert(messages)
        .values({
          conversationId: conv.id,
          senderUserId: user.id,
          body: d.initialMessage.trim(),
        })
        .returning();

      return { conversation: conv, message: msg };
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to start conversation" }, { status: 500 });
  }
}
