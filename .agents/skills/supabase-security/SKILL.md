---
name: supabase-security
description: >-
  Enforces PostgreSQL / Supabase Row-Level Security (RLS), least-privilege roles, private storage
  buckets, and cross-tenant isolation tests for Wezten. Activate when changing tables, auth, or storage.
---

# Supabase & PostgreSQL Security

## Purpose
Guarantee tenant and role isolation at the database layer in both local PostgreSQL 16 and Supabase PostgreSQL deployments.

## Constraints
- Every exposed/tenant table must enable and force RLS (`ALTER TABLE ... ENABLE/FORCE ROW LEVEL SECURITY`).
- Runtime application connections (`DATABASE_URL`) must use the non-superuser `app_user` role; never use `SUPABASE_SERVICE_ROLE_KEY` or `DATABASE_ADMIN_URL` in client-facing request paths.
- Private buckets/namespaces (`private/verifications`, `private/rfqs`, `private/quotations`, `private/messages`) must require authentication and ownership checks.
- Protect private buyer and supplier contact details from unauthenticated public access.

## Workflow
1. Update `src/db/rls.sql` whenever adding or modifying tenant tables.
2. Use `SECURITY DEFINER` helper functions for cross-table policy checks to avoid RLS recursion.
3. Run `npm run db:migrate` and `npm run test` (`tests/integration/rls-and-workflows.test.ts`) to verify cross-company and public-visitor isolation.

## Quality Checks
- Public visitors see 0 rows from `rfqs`, `conversations`, `messages`, `verification_documents`, and `audit_logs`.
- Supplier A cannot see Supplier B's quotations or private conversations.

## Common Mistakes to Avoid
- Forgetting `FORCE ROW LEVEL SECURITY` or testing RLS while connected as the table owner/superuser.

## References
- `src/db/rls.sql`
- `tests/integration/rls-and-workflows.test.ts`
- `SECURITY.md`
