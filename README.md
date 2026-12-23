# Wezten

**Global Agricultural B2B Marketplace & Trade Intelligence Platform**

Repository: `https://github.com/sayeesx/calton.git`

---

## 1. Introduction
**Wezten** is an asset-light global agricultural B2B marketplace and trade intelligence platform built to connect agricultural suppliers directly with international commercial buyers.

## 2. Product Vision
Establish a trusted global-to-global agricultural trading network backed by verified company identities, structured product specifications, sourced trade intelligence, and auditable Request-for-Quotation (RFQ) workflows—without owning farms, inventory, warehouses, trucks, or vessels.

## 3. Problem Being Solved
Cross-border agricultural trade suffers from fragmented supplier discovery, unverified directories, opaque quality specifications, fabricated trade leads, and unstructured email/chat negotiations. Wezten provides a single institutional platform with strict data provenance, HS-code structure, and database-enforced tenant privacy.

## 4. Initial Target Markets
- **Initial Supply Market**: India
- **Initial Demand Markets**: United Arab Emirates (UAE), Saudi Arabia, Germany, Netherlands
- **Global Readiness**: Data-driven `countries`, `regions`, `product_categories`, `product_subcategories`, and `hs_codes` schema supports worldwide multi-origin expansion without architectural rewrites.

## 5. Initial Product Categories
1. **Spices**: Black pepper, cardamom, turmeric, ginger, cinnamon, cloves, chilli, other spices.
2. **Coconut Products**: Coconut oil, copra, desiccated coconut, coconut milk, coconut powder, other coconut products.
3. **Cashew**: Raw cashew nuts (RCN), processed cashew kernels (W180–W450), cashew grades, cashew-based products.

## 6. MVP Scope (5 Core Modules)
1. **Supplier Registration & Product Catalogues** — Implemented (onboarding, profile completeness, document uploads, product CRUD, public SEO pages).
2. **International Importer Discovery** — Implemented (searchable importer directory with explicit provenance badges & contact gating).
3. **Country-Wise Agricultural Trade Intelligence** — Implemented (modular connectors, official CSV ingestion, Recharts visualizations, source attribution; live datasets ingested via CLI or Admin Console).
4. **Buyer RFQ & Supplier Quotations** — Implemented (structured RFQs, multi-supplier quotations, atomic PostgreSQL acceptance transactions).
5. **Buyer–Supplier Messaging & Enquiry Management** — Implemented (private context-linked conversations, rate limiting, spam reporting, polling fallback).

> **Note**: Payments, shipping/logistics management, insurance, AI assistants, and full customs automation are intentionally out of scope for Release 1.

## 7. Technology Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS, Radix UI primitives, Lucide icons, React Hook Form, Zod, TanStack Table, Recharts.
- **Backend & Database**: Next.js Route Handlers, PostgreSQL 16, Drizzle ORM, Forced Row-Level Security (`app_user`), pluggable storage (`local` / Cloudflare R2 / Supabase Storage).
- **Testing**: Vitest (unit & real PostgreSQL RLS integration tests) + Playwright (multi-actor E2E & SEO tests).

## 8. Architecture Overview
Wezten is a Server-Component-first **modular monolith** using hybrid rendering (SSG for guides, ISR for stable catalogues, SSR for search/portals) and database-enforced RLS. See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

## 9. Repository Structure
```text
/
├── AGENTS.md                       # 7 specialized agent roles & coordination rules
├── SECURITY.md                     # Security baseline & verification checklist
├── CONTRIBUTING.md                 # Branching, commits & PR verification
├── .agents/
│   ├── rules/                      # Always-on Antigravity engineering rules
│   └── skills/                     # 30 reusable domain & engineering skills
├── docs/                           # Architecture, DB, API, SEO, Perf, Testing, MCP & Roadmap
├── src/
│   ├── app/                        # Next.js App Router pages, API routes & sitemaps
│   ├── components/                 # UI primitives, dashboards, charts, messaging, SEO
│   ├── db/                         # Drizzle schema (39 tables), migrations, RLS SQL & seed
│   └── lib/                        # Auth, env, storage, rate-limit, audit, trade ingestion
└── tests/
    ├── unit/                       # Vitest unit tests
    ├── integration/                # Real PostgreSQL RLS & transaction tests
    └── e2e/                        # Playwright E2E & SEO tests
```

## 10. Prerequisites
- Node.js 22+
- Docker Desktop (for local PostgreSQL 16)

## 11. Local Development Setup
```bash
cp .env.example .env
docker compose up -d
npm install
npm run db:migrate
npm run db:seed
npm run dev
```
Open `http://localhost:3000`.

### Seeded Sample Accounts (Password: `DemoPass!2026`)
| Role | Email |
|---|---|
| Administrator | `admin@wezten.example` |
| Sample Supplier (Spices/Coconut) | `supplier.spices@wezten.example` |
| Sample Supplier (Cashew) | `supplier.cashew@wezten.example` |
| Sample Buyer (UAE) | `buyer.uae@wezten.example` |
| Sample Buyer (Germany) | `buyer.germany@wezten.example` |

> All seeded demo businesses and products are flagged `is_sample = true` and visibly badged in the UI.

## 12. Environment Variables
See [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md) and `.env.example`.

## 13. Database Setup
```bash
npm run db:generate   # Generate Drizzle SQL migration after schema edits
npm run db:migrate    # Apply SQL migrations + PostgreSQL RLS policies
npm run db:seed       # Seed countries, categories, HS codes, trade sources & sample records
```
See [docs/DATABASE.md](./docs/DATABASE.md).

## 14. Running Tests
```bash
npm run typecheck     # Strict TypeScript check
npm run test          # Vitest unit & real PostgreSQL RLS integration tests
npm run build         # Production Next.js build check
npm run test:e2e      # Playwright E2E tests against production build
```
See [docs/TESTING.md](./docs/TESTING.md).

## 15. Deployment Instructions
See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for low-cost production deployment with Supabase Free, Cloudflare CDN/R2, and Next.js hosting.

## 16. Security Guidance
Read [SECURITY.md](./SECURITY.md) before modifying auth, RLS, uploads, or API routes.

## 17. Contribution Guidelines
Read [CONTRIBUTING.md](./CONTRIBUTING.md) and [AGENTS.md](./AGENTS.md).

## 18. Roadmap
See [docs/DEVELOPMENT-ROADMAP.md](./docs/DEVELOPMENT-ROADMAP.md).

## 19. Data Source Attribution
Trade intelligence integrates with UN Comtrade, FAOSTAT, USDA FAS, Eurostat, APEDA, and India TradeStat with strict source attribution and zero fabricated statistics. See [docs/DATA_SOURCES.md](./docs/DATA_SOURCES.md).

## 20. Licence
Proprietary — All rights reserved by Wezten. (Update with your chosen commercial or open-source license file before external distribution.)
