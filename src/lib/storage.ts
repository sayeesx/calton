import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export const ALLOWED_DOCUMENT_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10 MB

export type StorageNamespace =
  | "public/products"
  | "private/verifications"
  | "private/rfqs"
  | "private/quotations"
  | "private/messages";

export interface StoredFile {
  storageKey: string;
  url: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
}

function getLocalRoot(): string {
  return path.resolve(process.cwd(), process.env.LOCAL_STORAGE_DIR || "./storage");
}

function safeExtension(fileName: string, mimeType: string): string {
  const extFromName = path.extname(fileName).toLowerCase().replace(/[^a-z0-9.]/g, "");
  if (extFromName && extFromName.length <= 6) return extFromName;
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/avif": ".avif",
    "application/pdf": ".pdf",
    "text/csv": ".csv",
  };
  return map[mimeType] || ".bin";
}

export async function saveUploadedFile(
  file: File,
  namespace: StorageNamespace
): Promise<StoredFile> {
  const isImageNs = namespace === "public/products";
  const allowedMimes = isImageNs ? ALLOWED_IMAGE_MIME : ALLOWED_DOCUMENT_MIME;
  const maxBytes = isImageNs ? MAX_IMAGE_BYTES : MAX_DOCUMENT_BYTES;

  if (!allowedMimes.has(file.type)) {
    throw new Error(`Unsupported file type: ${file.type}`);
  }
  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(`File size must be between 1 byte and ${Math.round(maxBytes / 1024 / 1024)} MB`);
  }

  const ext = safeExtension(file.name, file.type);
  const id = crypto.randomUUID();
  const storageKey = `${namespace}/${id}${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const fullPath = path.join(getLocalRoot(), storageKey);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);

  return {
    storageKey,
    url: `/api/files/${storageKey}`,
    fileName: file.name.replace(/[^\w.\-\s()]/g, "_").slice(0, 180),
    mimeType: file.type,
    fileSizeBytes: buffer.length,
  };
}

export async function readStoredFile(
  storageKey: string
): Promise<{ buffer: Buffer; resolvedPath: string } | null> {
  const normalized = path.posix.normalize(storageKey).replace(/^(\.\.(\/|\\|$))+/, "");
  if (normalized.includes("..")) return null;
  const root = getLocalRoot();
  const fullPath = path.resolve(root, normalized);
  if (!fullPath.startsWith(root)) return null;
  try {
    const buffer = await fs.readFile(fullPath);
    return { buffer, resolvedPath: fullPath };
  } catch {
    return null;
  }
}
