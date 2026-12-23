---
name: database-engineering
description: >-
  Guides PostgreSQL 16 schema design, Drizzle ORM migrations, indexing, constraints, and Row-Level
  Security (RLS) for Wezten. Activate when modifying tables, indexes, queries, or RLS policies.
---

# Database Engineering

## Purpose
Maintain a normalized, high-performance PostgreSQL 16 schema with strict referential integrity and database-enforced Row-Level Security.

## Constraints
- Use UUID primary keys, explicit foreign keys with intentional `onDelete` behavior, and `createdAt`/`updatedAt` timestamps.
- Keep searchable/reportable attributes in typed relational columns; reserve `jsonb` strictly for genuinely flexible attributes (e.g. `quality_specs`, `metadata`).
- Never bypass migrations—generate SQL migrations with `npm run db:generate` and apply with `npm run db:migrate`.
- All tenant/private tables must have `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` in `src/db/rls.sql`.
- Avoid cross-table RLS recursion by using `SECURITY DEFINER` helper functions.

## Workflow
1. Edit modular schema files in `src/db/schema/`.
2. Add composite indexes for new filter/sort access patterns.
3. Generate migration (`npx drizzle-kit generate`) and update `src/db/rls.sql` if new private tables are added.
4. Run `npm run db:migrate` and `npm run test` to verify RLS isolation against `app_user`.

## Quality Checks
- No N+1 queries on list endpoints; paginate large result sets.
- RLS integration tests pass for public, supplier, buyer, and admin actors.

## Common Mistakes to Avoid
- Creating mutual RLS subqueries between two RLS-protected tables (causes `infinite recursion detected in policy`).
- Running runtime app queries with the PostgreSQL superuser role instead of `app_user`.

## References
- `src/db/schema/`
- `src/db/rls.sql`
- `docs/DATABASE.md`
