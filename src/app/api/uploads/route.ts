import { NextResponse } from "next/server";
import { requireUser, AuthError } from "@/lib/auth";
import { saveUploadedFile, type StorageNamespace } from "@/lib/storage";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const VALID_NAMESPACES = new Set<StorageNamespace>([
  "public/products",
  "private/verifications",
  "private/rfqs",
  "private/quotations",
  "private/messages",
]);

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const rl = checkRateLimit(`upload:${user.id}:${getClientIp(request)}`, 30, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Upload rate limit exceeded" }, { status: 429 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const namespace = String(formData.get("namespace") || "public/products") as StorageNamespace;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }
    if (!VALID_NAMESPACES.has(namespace)) {
      return NextResponse.json({ error: "Invalid storage namespace" }, { status: 400 });
    }

    const stored = await saveUploadedFile(file, namespace);
    return NextResponse.json(stored, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
