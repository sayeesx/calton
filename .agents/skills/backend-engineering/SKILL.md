---
name: backend-engineering
description: >-
  Guides server-side business logic, authentication, RBAC, rate limiting, ACID transactions, and
  error handling in Wezten Route Handlers. Activate when building or modifying backend endpoints.
---

# Backend Engineering

## Purpose
Build reliable, secure, transactional server-side workflows for B2B trade operations in Next.js Route Handlers.

## Constraints
- Every mutating endpoint must authenticate via `requireUser()` or `requireRole()`, validate inputs with Zod, and execute database operations inside `withRlsContext(toRlsActor(user), tx)`.
- Use PostgreSQL transactions for multi-step state transitions (e.g., RFQ quotation acceptance, enquiry + conversation creation, company registration).
- Apply `checkRateLimit()` on auth, messaging, RFQ, enquiry, and upload endpoints.
- Write audit events via `logAuditEvent()` for all sensitive state mutations.

## Workflow
1. Check authentication and role requirements first.
2. Validate request body/query with Zod and return HTTP `400` with structured field errors on failure.
3. Run business logic inside `withRlsContext()` so PostgreSQL RLS enforces tenant isolation.
4. Return consistent JSON envelopes and never leak stack traces or SQL errors to clients.

## Quality Checks
- Auth errors return `401` (unauthenticated) or `403` (unauthorized); missing or RLS-hidden records return `404`.
- Rate-limited endpoints return `429` with `Retry-After` when exceeded.
- Integration tests verify both authorized and unauthorized callers.

## Common Mistakes to Avoid
- Using `adminDb` inside user-facing route handlers where `withRlsContext()` is required.
- Updating `quotations` and `rfqs` in separate non-transactional queries.

## References
- `src/lib/auth.ts`
- `src/lib/rate-limit.ts`
- `docs/API.md`
