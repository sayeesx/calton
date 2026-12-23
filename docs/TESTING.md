# Wezten — Testing & Quality Assurance

## Test Layers

| Layer | Runner | Location | What It Verifies |
|---|---|---|---|
| **Unit Tests** | Vitest | `tests/unit/utils-and-csv.test.ts` | Slug generation, currency formatting, profile completeness, scrypt hashing, rate limiting, trade CSV parser |
| **PostgreSQL RLS & Workflow Integration** | Vitest | `tests/integration/rls-and-workflows.test.ts` | Real PostgreSQL 16 `app_user` RLS isolation across public/supplier/buyer/admin actors, confidential quotation isolation, trade ingestion idempotency |
| **End-to-End & SEO** | Playwright | `tests/e2e/marketplace.spec.ts` | SSR HTML, canonical tags, JSON-LD, `/robots.txt`, `/sitemap.xml`, unauthenticated route/API blocking, and full multi-actor Supplier → Admin Verify → Buyer RFQ → Quotation → Accept → Bidirectional Messaging flow |

## Commands
```bash
npm run typecheck
npm run test
npm run build
npm run test:e2e
```
