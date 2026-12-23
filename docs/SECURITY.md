# Wezten — Security Reference

The canonical security baseline, threat controls, and verification limitations are maintained in the repository root [SECURITY.md](../SECURITY.md) so security researchers and contributors find it immediately.

Key implementation references:
- Authentication & sessions: `src/lib/auth.ts`
- PostgreSQL RLS policies: `src/db/rls.sql`
- Rate limiting: `src/lib/rate-limit.ts`
- File upload validation: `src/lib/storage.ts`
- Audit logging: `src/lib/audit.ts`
- RLS & permission tests: `tests/integration/rls-and-workflows.test.ts` and `tests/e2e/marketplace.spec.ts`
