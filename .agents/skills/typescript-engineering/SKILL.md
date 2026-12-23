---
name: typescript-engineering
description: >-
  Enforces strict TypeScript, Zod schema validation, safe type narrowing, and clean error handling
  across Wezten. Activate when writing or refactoring TypeScript modules, types, or schemas.
---

# TypeScript Engineering

## Purpose
Maintain strict compile-time safety across database models, API payloads, and React components with zero ignored errors.

## Constraints
- `strict: true` in `tsconfig.json` is mandatory; never weaken compiler options.
- Avoid `any` and unsafe type assertions. Use `unknown` with Zod or explicit type guards instead.
- Never use `@ts-ignore` or `@ts-expect-error` to silence real type defects.
- Derive runtime-validated DTO types from Zod (`z.infer<typeof schema>`) and DB types from Drizzle (`$inferSelect`, `$inferInsert`).

## Workflow
1. Define Zod schemas for external boundaries (HTTP bodies, query params, CSV rows, env vars).
2. Share domain types in `src/lib/` or `src/db/schema/`.
3. Handle `unknown` catch blocks safely (`err instanceof Error ? err.message : ...`).
4. Verify with `npm run typecheck`.

## Quality Checks
- `npm run typecheck` exits with code 0 and zero errors.
- No untyped JSON payloads crossing API boundaries.

## Common Mistakes to Avoid
- Casting untrusted `request.json()` directly to an interface without Zod validation.
- Letting Drizzle JSONB union literals drift from `Record<string, string>`.

## References
- `tsconfig.json`
- `src/lib/env.ts`
