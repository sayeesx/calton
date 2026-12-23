---
name: software-architecture
description: >-
  Guides modular monolith architecture, domain boundaries, and technical decision reviews for Wezten.
  Activate when designing new modules, refactoring shared services, or evaluating new infrastructure.
---

# Software Architecture (Wezten)

## Purpose
Keep Wezten a clean, maintainable modular monolith in Next.js 15 + PostgreSQL 16 without premature microservices or unnecessary abstractions.

## Constraints
- Preserve domain boundaries across the 5 core modules: Catalogue, Importer Discovery, Trade Intelligence, RFQs/Quotations, and Messaging.
- Do not introduce Redis, Kafka, Kubernetes, message queues, or separate microservices unless a measured bottleneck justifies them.
- Keep shared domain logic in `src/lib/` and database schemas in `src/db/schema/`; never duplicate business logic across route handlers and UI components.

## Workflow
1. Inspect existing modules in `src/` and `docs/ARCHITECTURE.md` before proposing changes.
2. Define data ownership, RLS boundaries, and transaction scopes first.
3. Prefer direct PostgreSQL + Drizzle transactions over distributed coordination.
4. Update `docs/ARCHITECTURE.md` whenever a new module, integration, or rendering boundary is added.

## Quality Checks
- No circular imports between domain modules.
- Business rules live on the server, never exclusively in client components.
- Every new dependency is justified in terms of bundle size, maintenance, and cost.

## Common Mistakes to Avoid
- Splitting tightly coupled B2B workflows (e.g., RFQ acceptance and quotation rejection) across separate services.
- Creating premature generic repository wrappers over Drizzle ORM.

## References
- `docs/ARCHITECTURE.md`
- `docs/DATABASE.md`
