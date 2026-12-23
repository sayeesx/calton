---
name: secure-file-handling
description: >-
  Enforces strict MIME validation, file size caps, sanitized filenames, path-traversal protection,
  and private access control for uploads in Wezten. Activate when working on uploads or attachments.
---

# Secure File Handling

## Purpose
Prevent malicious uploads, storage abuse, path traversal, and unauthorized access to sensitive trade documents (IEC/GSTIN/FSSAI certificates, RFQ specs, quotation/message attachments).

## Constraints
- Allowlist MIME types explicitly: images (`jpeg`, `png`, `webp`, `avif` <= 5 MB) and documents (`pdf`, images, `csv`, `xlsx` <= 10 MB).
- Generate UUID storage keys (`storageKey`) rather than trusting user-supplied filenames on disk or object storage.
- Normalize and verify resolved paths against the storage root to block `../` traversal.
- Default sensitive uploads to `private/*` namespaces and require authentication on `/api/files/private/*` (or short-lived signed URLs in R2/Supabase Storage).
- Never mark uploaded company documents as verified until an administrator approves them.

## Workflow
1. Route uploads through `POST /api/uploads` with explicit namespace validation and rate limiting.
2. Persist validated metadata in the corresponding attachment table (`verification_documents`, `product_images`, `rfq_attachments`, `quotation_attachments`, `message_attachments`).
3. Serve files with `X-Content-Type-Options: nosniff` and appropriate `Cache-Control`.

## Quality Checks
- Unsupported MIME types and oversized files are rejected with `400`.
- Unauthenticated requests to `/api/files/private/*` return `401`.

## Common Mistakes to Avoid
- Serving user-uploaded HTML or SVG files inline from the application origin (XSS risk).

## References
- `src/lib/storage.ts`
- `src/app/api/uploads/route.ts`
- `src/app/api/files/[...key]/route.ts`
