---
name: testing-engineering
description: >-
  Guides unit, integration, API, auth, and PostgreSQL RLS testing in Vitest for Wezten. Activate
  when writing tests or verifying changes before completion.
---

# Testing Engineering

## Purpose
Ensure real persistence, authentication, authorization, transactions, and parsers are verified automatically against PostgreSQL 16—never relying on mocked success claims.

## Constraints
- Run unit tests (`tests/unit/*.test.ts`) for pure utilities, security primitives, and CSV parsers.
- Run integration tests (`tests/integration/*.test.ts`) against the real PostgreSQL 16 database using `withRlsContext()` and `app_user` to verify RLS isolation and transactional state changes.
- Always clean up synthetic integration test records after assertions so tests remain repeatable.
- Never mark a feature complete without running `npm run typecheck`, `npm run test`, and relevant Playwright E2E checks.

## Workflow
1. Write unit tests for new validation schemas, calculations, and parsers.
2. Add integration tests verifying both happy-path persistence and negative unauthorized access.
3. Run `npm run test` and verify 100% pass rate with zero skipped tests.

## Quality Checks
- Cross-tenant RLS isolation tests cover public, supplier, buyer, and admin roles.
- Trade ingestion deduplication is tested idempotently.

## Common Mistakes to Avoid
- Mocking PostgreSQL in RLS tests (hides real policy recursion or permission bugs).

## References
- `vitest.config.ts`
- `tests/unit/`
- `tests/integration/`
- `docs/TESTING.md`
