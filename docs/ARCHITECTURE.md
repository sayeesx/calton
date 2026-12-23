# Wezten — System Architecture

## Architectural Style
Wezten is a **modular monolith** built on Next.js 15 (App Router), TypeScript, Tailwind CSS, PostgreSQL 16, and Drizzle ORM.

```text
Browser / Search Crawler
   │
   ▼
Cloudflare CDN & WAF (Production)
   │
   ▼
Next.js 15 App Router
   ├── Public SEO Routes (SSG / ISR / SSR HTML)
   ├── Authenticated Portals (/dashboard/supplier, /dashboard/buyer, /admin)
   ├── REST Route Handlers (/api/*) — Zod validation + Rate limiting + Audit logs
   └── Trade Ingestion CLI & Admin CSV Importer (src/lib/ingestion/)
   │
   ├── PostgreSQL 16 (39 tables + Forced RLS on non-superuser `app_user`)
   └── StorageProvider (Local disk dev / Cloudflare R2 / Supabase Storage)
```

## Core Design Principles
1. **Server Components by Default**: Public catalogue, supplier directory, importer discovery, trade intelligence, and export guides render full HTML server-side.
2. **Database-Enforced Isolation**: Runtime queries execute inside `withRlsContext(actor, tx)` so PostgreSQL enforces tenant and role policies independently of application code.
3. **ACID Commercial Workflows**: Multi-table operations (company registration, RFQ quotation acceptance, enquiry + conversation creation) run in PostgreSQL transactions.
4. **Zero Premature Infrastructure**: No Redis, Kafka, Kubernetes, or microservices at MVP stage.
