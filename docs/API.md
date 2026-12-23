# Wezten — API Reference

All Route Handlers validate inputs with **Zod**, enforce auth/RBAC via `requireUser()` / `requireRole()`, and run queries within `withRlsContext()`.

## Authentication
- `POST /api/auth/register` — Register supplier/buyer account + company
- `POST /api/auth/login` — Authenticate and set `wezten_session` HTTP-only cookie
- `POST /api/auth/logout` — Destroy session and clear cookie
- `GET /api/auth/me` — Return current user & company context
- `POST /api/auth/verify-email` — Consume single-use email verification token
- `POST /api/auth/reset-password` — Request or confirm password reset

## Company, Documents & Products
- `GET/PATCH /api/company` — Manage own company profile & submit for admin verification
- `GET/POST /api/company/documents` — List or attach verification documents (`verifiedByAdmin: false`)
- `GET/POST /api/products` — Search public products or create supplier listing
- `PATCH/DELETE /api/products/[id]` — Update (records 301 `slug_redirects` on slug change) or delete product
- `POST /api/uploads` — Validated file upload (`public/products`, `private/*`)
- `GET /api/files/[...key]` — Serve public images (immutable cache) or private attachments (auth required)

## Importer Discovery & Trade Intelligence
- `GET/POST /api/importers` — Filter importers (contact info gated from guests) or add record (Admin)
- `GET /api/trade` — Public cached query of sourced historical trade statistics
- `POST /api/trade/ingest` — Admin connector trigger or official CSV upload

## RFQs, Quotations, Enquiries & Messaging
- `GET/POST /api/rfqs` — List accessible RFQs or publish Buyer RFQ
- `GET/PATCH /api/rfqs/[id]` — Inspect RFQ + quotes or update status
- `GET/POST /api/quotations` — List quotations or submit Supplier quotation (transactional)
- `PATCH /api/quotations/[id]` — Supplier revise/withdraw; Buyer accept/reject/clarify (atomic transaction)
- `GET/POST /api/enquiries` — List enquiries or submit product enquiry (creates linked conversation)
- `GET/POST /api/conversations` — List or start private B2B conversation
- `GET/POST /api/conversations/[id]/messages` — Read (updates `lastReadAt`) or send rate-limited message
- `POST /api/messages/[id]/report` — Report spam/abuse to moderation queue

## Admin
- `GET/PATCH /api/admin/verifications` — Review company documents & approve/reject/suspend
- `GET /api/admin/audit-logs` — Inspect recent audit events
