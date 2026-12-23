---
name: buyer-verification
description: >-
  Governs company identity verification, importer provenance classification, document review, and
  anti-fabrication rules for Wezten. Activate when working on supplier/buyer verification or importer discovery.
---

# Buyer & Supplier Verification

## Purpose
Maintain high commercial trust on Wezten by separating verified entities from unverified submissions and public/historical importer records.

## Constraints
- **Never mark submitted documents as verified** until an administrator explicitly reviews and approves them via `/api/admin/verifications`.
- Only `verified` and `isPublic = true` suppliers and their `published` products may appear in public directories and XML sitemaps.
- Strictly distinguish importer provenance via `importers.provenanceType`:
  1. `verified_business` — Officially verified business.
  2. `public_directory` — Discovered from public business registries.
  3. `historical_shipment` — Historical shipment evidence only.
  4. `active_rfq_buyer` — Buyer with current purchase requirements.
  5. `sample_demo` — Clearly badged demonstration placeholder.
- Never label historical importers as active buyers without current RFQ/purchase evidence.
- Never fabricate company names, emails, phone numbers, or shipment records.

## Workflow
1. Allow companies to upload verification documents into `private/verifications` (`verifiedByAdmin: false`).
2. Review submissions in `/admin`, inspect documents, and set `verified` / `rejected` / `suspended` with `reviewNotes` and an audit log entry.

## Quality Checks
- Unverified companies cannot self-publish to public directories or sitemaps.
- Importer discovery pages display provenance badges and collection dates on every record.

## Common Mistakes to Avoid
- Auto-verifying new signups or treating scraped directory entries as verified active buyers.

## References
- `src/app/api/admin/verifications/route.ts`
- `src/app/buyers/page.tsx`
