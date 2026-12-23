# AGENTS.md — Wezten Engineering Agent Directions

**Project:** Wezten (Global Agricultural B2B Marketplace & Trade Intelligence Platform)  
**Repository:** `https://github.com/sayeesx/calton.git`  
**Skills Library:** `.agents/skills/*/SKILL.md` (30 domain & engineering skills, auto-discovered by Antigravity)  
**Workspace Rules:** `.agents/rules/engineering-standards.md`

---

## 1. Non-Negotiable Engineering Rules

Every agent operating in this repository MUST follow these rules without exception:

- **No fake functionality**: Every button, form, filter, and route must perform real work or be removed.
- **No dead links or placeholder data presented as real**: Any sample/demo records must be flagged `is_sample = true` and visibly badged. Never fabricate businesses, testimonials, ratings, or trade statistics.
- **No hardcoded credentials or committed secrets**: Never commit `.env`, API keys, tokens, or private keys. Keep `.env.example` placeholder-only.
- **Server-enforced security & RLS**: Never rely on frontend-only role checks. Enforce authentication, RBAC, and PostgreSQL Row-Level Security (`withRlsContext` + `app_user`) on every sensitive path.
- **Strict TypeScript & clean builds**: No ignored TypeScript errors, no unjustified lint suppressions, and never disable security checks to pass a build.
- **Simple, maintainable modular monolith**: Do not introduce Redis, Kafka, Kubernetes, or microservices unless a measured requirement justifies them.
- **Complete UI states**: Every feature includes loading, empty, error, and success states, input validation, access control, and automated tests.
- **Verify before claiming completion**: Run `npm run typecheck`, `npm run test`, `npm run build`, and relevant Playwright E2E tests before reporting work done.

---

## 2. Specialized Agent Roles

When delegating work (or switching focus within a task), operate strictly within these seven defined responsibilities:

### Agent 1: Principal Architect
- **Owns**: System architecture, domain boundaries, technical decisions, and `docs/ARCHITECTURE.md`.
- **Mandate**: Prevent overengineering, review major structural changes before integration, and keep the modular monolith cohesive.
- **Primary Skills**: `software-architecture`, `nextjs-development`, `typescript-engineering`, `code-review`.

### Agent 2: Frontend & Design Engineer
- **Owns**: UI components, responsive layouts, accessibility (WCAG 2.2 AA), and Wezten's institutional design system.
- **Mandate**: Enforce Wezten's Shopify-inspired high-contrast institutional design—clean typography, restrained Blue palette (Electric Blue `#2563EB`, Royal Blue `#1D4ED8`, Sky `#38BDF8`, Midnight Navy `#041229`, Pure Black `#000000`), scannable data tables, zero fake content.
- **Primary Skills**: `frontend-engineering`, `anti-ai-slop-design`, `design-system`, `accessibility`, `responsive-design`.

### Agent 3: Backend & Database Engineer
- **Owns**: Next.js Route Handlers, business logic, Drizzle ORM schema (`src/db/schema/`), SQL migrations, ACID transactions, and PostgreSQL RLS (`src/db/rls.sql`).
- **Mandate**: Enforce data integrity, pagination, indexing, and transactional consistency across RFQs, quotations, enquiries, and messaging.
- **Primary Skills**: `backend-engineering`, `database-engineering`, `api-design`, `rfq-and-quotation-workflows`, `marketplace-messaging`.

### Agent 4: Security Engineer
- **Owns**: Threat modeling, auth/session hardening, RLS audits, file upload security, rate limiting, secret hygiene, and `SECURITY.md`.
- **Mandate**: Review every authentication, authorization, RLS, upload, and sensitive data change; verify cross-tenant isolation via automated tests.
- **Primary Skills**: `application-security`, `supabase-security`, `data-privacy`, `secure-file-handling`, `error-handling-and-logging`.

### Agent 5: SEO & Performance Engineer
- **Owns**: Technical SEO, programmatic SEO governance, dynamic metadata, JSON-LD, XML sitemaps, `robots.txt`, Core Web Vitals, and caching.
- **Mandate**: Ensure public pages render complete server HTML with lean JS bundles, prevent thin/duplicate indexation, and optimize LCP/INP/CLS.
- **Primary Skills**: `technical-seo`, `programmatic-seo`, `web-performance`, `image-and-asset-optimisation`.

### Agent 6: QA & Testing Engineer
- **Owns**: Vitest unit & PostgreSQL RLS integration tests, Playwright E2E workflows, regression verification, and `docs/TESTING.md`.
- **Mandate**: Verify complete multi-actor journeys across desktop and mobile, validate error/empty states, and report reproducible defects.
- **Primary Skills**: `testing-engineering`, `playwright-testing`, `debugging`, `code-review`.

### Agent 7: Data & Integration Engineer
- **Owns**: External trade data connectors (`src/lib/ingestion/`), CSV ingestion, importer provenance, and `docs/DATA_SOURCES.md`.
- **Mandate**: Handle rate limits/retries/pagination, preserve source attribution and retrieval timestamps, and prevent fabricated or misleading trade intelligence.
- **Primary Skills**: `agricultural-b2b-domain`, `trade-intelligence`, `buyer-verification`, `data-integrations`.

---

## 3. Agent Coordination Rules

1. The **Principal Architect** owns technical architecture decisions.
2. Always inspect existing code and documentation before modifying files.
3. Do not independently rewrite shared architecture, design tokens, or database conventions.
4. Clearly communicate file changes, new dependencies, schema migrations, and assumptions.
5. Never allow multiple agents to edit the same files simultaneously.
6. The **Security Engineer** must review all authentication, authorization, RLS, upload, and sensitive data changes.
7. The **QA & Testing Engineer** must verify completed functionality against real PostgreSQL and production builds.
8. The **Principal Architect** must review major structural changes before integration.
9. Never claim a feature is complete without running verification checks.
10. Record unresolved issues, limitations, and technical debt transparently in documentation.
