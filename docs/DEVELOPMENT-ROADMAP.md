# Wezten — Development Roadmap

## Phase 1: Engineering Foundation & Core MVP *(Completed)*
- Modular Next.js 15 + PostgreSQL 16 + Drizzle ORM architecture.
- 39-table relational schema with Forced RLS on `app_user`.
- 30 reusable Antigravity skills, `AGENTS.md`, security baseline, and documentation suite.
- All 5 core modules implemented and verified with Vitest (unit + RLS) and Playwright E2E tests:
  1. Supplier registration, profile completeness, document uploads & product catalogues.
  2. International importer discovery with strict provenance classification.
  3. Trade intelligence dashboard, modular connectors & official CSV ingestion.
  4. Buyer RFQs & Supplier quotations with atomic PostgreSQL acceptance transactions.
  5. Buyer–Supplier messaging, enquiries, rate limiting & abuse reporting.

## Phase 2: Production Hardening & Live Data *(Next)*
- Connect prioritized MCP integrations one by one (GitHub → Context7 → Supabase).
- Connect transactional email provider for live email verification & password resets.
- Configure Cloudflare R2 storage & binary magic-byte validation on uploads.
- Ingest initial official UN Comtrade / Eurostat / APEDA / India TradeStat datasets for India, UAE, Saudi Arabia, Germany, and Netherlands.
- Deploy to production behind Cloudflare CDN/WAF and verify Lighthouse scores (>= 95) & Google Rich Results Test.

## Phase 3: Global Corridor Expansion *(Planned)*
- Onboard verified suppliers and buyers across initial India → GCC/EU corridors.
- Expand supply origins (e.g., Vietnam, Indonesia, Brazil) and agricultural categories using the existing data-driven taxonomy.
- Add genuine localized pages (`hreflang` + `x-default`) only when full professional translations exist.
