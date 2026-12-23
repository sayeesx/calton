import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, asc, and } from "drizzle-orm";
import { withRlsContext } from "@/db";
import {
  conversations,
  conversationParticipants,
  messages,
  messageAttachments,
  users,
} from "@/db/schema";
import { requireUser, toRlsActor, AuthError } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const sendMessageSchema = z.object({
  body: z.string().min(1).max(4000),
  attachments: z
    .array(
      z.object({
        fileName: z.string(),
        storageKey: z.string(),
        mimeType: z.string(),
        fileSizeBytes: z.number().int().positive(),
      })
    )
    .optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    const data = await withRlsContext(toRlsActor(user), async (tx) => {
      const [conv] = await tx
        .select()
        .from(conversations)
        .where(eq(conversations.id, id))
        .limit(1);
      if (!conv) return null;

      const msgs = await tx
        .select({
          id: messages.id,
          conversationId: messages.conversationId,
          senderUserId: messages.senderUserId,
          senderName: users.fullName,
          senderRole: users.primaryRole,
          body: messages.body,
          isFlagged: messages.isFlagged,
          createdAt: messages.createdAt,
        })
        .from(messages)
        .innerJoin(users, eq(messages.senderUserId, users.id))
        .where(eq(messages.conversationId, id))
        .orderBy(asc(messages.createdAt));

      // Update read timestamp for participant
      if (user.companyId) {
        const existingPart = await tx
          .select()
          .from(conversationParticipants)
          .where(
            and(
              eq(conversationParticipants.conversationId, id),
              eq(conversationParticipants.userId, user.id)
            )
          )
          .limit(1);

        if (existingPart.length > 0) {
          await tx
            .update(conversationParticipants)
            .set({ lastReadAt: new Date() })
            .where(eq(conversationParticipants.id, existingPart[0].id));
        } else {
          await tx
            .insert(conversationParticipants)
            .values({
              conversationId: id,
              userId: user.id,
              companyId: user.companyId,
              lastReadAt: new Date(),
            })
            .onConflictDoNothing();
        }
      }

      return { conversation: conv, messages: msgs };
    });

    if (!data) {
      return NextResponse.json({ error: "Conversation not found or access denied" }, { status: 404 });
    }
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load messages" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    const rl = checkRateLimit(`msg:${user.id}:${getClientIp(request)}`, 40, 5 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Message rate limit reached. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = sendMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Message body is required" }, { status: 400 });
    }

    const created = await withRlsContext(toRlsActor(user), async (tx) => {
      const [conv] = await tx
        .select()
        .from(conversations)
        .where(eq(conversations.id, id))
        .limit(1);
      if (!conv) return null;

      const [msg] = await tx
        .insert(messages)
        .values({
          conversationId: conv.id,
          senderUserId: user.id,
          body: parsed.data.body.trim(),
        })
        .returning();

      if (parsed.data.attachments?.length) {
        for (const att of parsed.data.attachments) {
          await tx.insert(messageAttachments).values({
            messageId: msg.id,
            ...att,
          });
        }
      }

      await tx
        .update(conversations)
        .set({ lastMessageAt: new Date() })
        .where(eq(conversations.id, conv.id));

      return msg;
    });

    if (!created) {
      return NextResponse.json({ error: "Conversation not found or access denied" }, { status: 404 });
    }

    return NextResponse.json({ message: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
