---
name: debugging
description: >-
  Guides systematic root-cause debugging and regression testing for Wezten backend, database, RLS,
  and Next.js runtime issues. Activate when diagnosing errors, test failures, or unexpected behavior.
---

# Systematic Debugging

## Purpose
Resolve defects by reproducing them deterministically, finding the underlying root cause, and adding regression coverage rather than patching symptoms.

## Workflow
1. **Reproduce**: Capture the exact failing command, HTTP status, SQL error, or Playwright trace.
2. **Isolate**: Narrow down whether the failure is in schema/RLS (`src/db/rls.sql`), Route Handler validation/auth, Next.js routing/SSR, or client state.
3. **Fix Root Cause**: Apply the minimal clean fix without weakening TypeScript, lint, or security rules.
4. **Verify & Lock In**: Add or update a Vitest or Playwright test that fails before the fix and passes after.

## Quality Checks
- Original reproduction command exits with code 0.
- Full `npm run typecheck`, `npm run test`, and `npm run build` remain green.

## Common Mistakes to Avoid
- Disabling RLS, weakening Zod schemas, or skipping failing tests to get a green build.

## References
- `docs/TESTING.md`
- `docs/DATABASE.md`
