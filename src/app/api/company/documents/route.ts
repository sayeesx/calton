import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { verificationDocuments } from "@/db/schema";
import { requireUser, toRlsActor, AuthError } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";

const docSchema = z.object({
  documentType: z.enum(["gstin", "iec", "fssai", "incorporation", "phytosanitary", "other"]),
  fileName: z.string().min(1).max(200),
  storageKey: z.string().min(1).max(300),
  mimeType: z.string().min(1).max(100),
  fileSizeBytes: z.number().int().positive(),
});

export async function GET() {
  try {
    const user = await requireUser();
    if (!user.companyId) return NextResponse.json({ documents: [] });

    const docs = await withRlsContext(toRlsActor(user), async (tx) =>
      tx
        .select()
        .from(verificationDocuments)
        .where(eq(verificationDocuments.companyId, user.companyId!))
    );
    return NextResponse.json({ documents: docs });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load documents" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (!user.companyId) {
      return NextResponse.json({ error: "Company profile required" }, { status: 400 });
    }
    const body = await request.json();
    const parsed = docSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid document metadata" }, { status: 400 });
    }

    const doc = await withRlsContext(toRlsActor(user), async (tx) => {
      const [inserted] = await tx
        .insert(verificationDocuments)
        .values({
          companyId: user.companyId!,
          documentType: parsed.data.documentType,
          fileName: parsed.data.fileName,
          storageKey: parsed.data.storageKey,
          mimeType: parsed.data.mimeType,
          fileSizeBytes: parsed.data.fileSizeBytes,
          verifiedByAdmin: false, // Never verified until an administrator approves
          uploadedBy: user.id,
        })
        .returning();
      return inserted;
    });

    await logAuditEvent({
      actorUserId: user.id,
      action: "company.document_uploaded",
      entityType: "verification_document",
      entityId: doc.id,
      metadata: { documentType: doc.documentType },
    });

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to save document" }, { status: 500 });
  }
}
