import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { products, slugRedirects } from "@/db/schema";
import { requireRole, toRlsActor, AuthError } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { logAuditEvent } from "@/lib/audit";

const patchProductSchema = z.object({
  name: z.string().min(3).max(160).optional(),
  description: z.string().min(20).max(5000).optional(),
  grade: z.string().max(120).nullable().optional(),
  moq: z.coerce.number().positive().optional(),
  unit: z.string().min(1).max(20).optional(),
  availableQuantity: z.coerce.number().nonnegative().nullable().optional(),
  indicativePrice: z.coerce.number().positive().nullable().optional(),
  packagingInfo: z.string().max(500).nullable().optional(),
  status: z.enum(["draft", "pending_review", "published", "archived", "rejected"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole(["supplier", "admin"]);
    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const updated = await withRlsContext(toRlsActor(user), async (tx) => {
      const [existing] = await tx.select().from(products).where(eq(products.id, id)).limit(1);
      if (!existing) return null;

      const patch: Partial<typeof products.$inferInsert> = { updatedAt: new Date() };
      if (parsed.data.name && parsed.data.name !== existing.name) {
        patch.name = parsed.data.name.trim();
        const nextSlug = `${slugify(parsed.data.name)}-${existing.id.slice(0, 6)}`;
        patch.slug = nextSlug;
        await tx
          .insert(slugRedirects)
          .values({ entityType: "product", oldSlug: existing.slug, newSlug: nextSlug })
          .onConflictDoNothing();
      }
      if (parsed.data.description !== undefined) patch.description = parsed.data.description.trim();
      if (parsed.data.grade !== undefined) patch.grade = parsed.data.grade;
      if (parsed.data.moq !== undefined) patch.moq = String(parsed.data.moq);
      if (parsed.data.unit !== undefined) patch.unit = parsed.data.unit;
      if (parsed.data.availableQuantity !== undefined) {
        patch.availableQuantity =
          parsed.data.availableQuantity != null ? String(parsed.data.availableQuantity) : null;
      }
      if (parsed.data.indicativePrice !== undefined) {
        patch.indicativePrice =
          parsed.data.indicativePrice != null ? String(parsed.data.indicativePrice) : null;
      }
      if (parsed.data.packagingInfo !== undefined) patch.packagingInfo = parsed.data.packagingInfo;
      if (parsed.data.status !== undefined) patch.status = parsed.data.status;

      const [row] = await tx.update(products).set(patch).where(eq(products.id, id)).returning();
      return row ?? null;
    });

    if (!updated) {
      return NextResponse.json({ error: "Product not found or access denied" }, { status: 404 });
    }

    await logAuditEvent({
      actorUserId: user.id,
      action: "product.updated",
      entityType: "product",
      entityId: updated.id,
    });

    return NextResponse.json({ product: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole(["supplier", "admin"]);
    const { id } = await context.params;

    const deleted = await withRlsContext(toRlsActor(user), async (tx) => {
      const [row] = await tx.delete(products).where(eq(products.id, id)).returning();
      return row ?? null;
    });

    if (!deleted) {
      return NextResponse.json({ error: "Product not found or access denied" }, { status: 404 });
    }

    await logAuditEvent({
      actorUserId: user.id,
      action: "product.deleted",
      entityType: "product",
      entityId: id,
    });

    return NextResponse.json({ deleted: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
