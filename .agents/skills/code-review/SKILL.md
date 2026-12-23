---
name: code-review
description: >-
  Provides a structured engineering review checklist covering correctness, security, RLS, SEO,
  performance, and anti-AI-slop standards for Wezten. Activate before committing or merging changes.
---

# Code Review

## Purpose
Catch correctness, security, performance, and maintainability defects before code is committed or pushed.

## Checklist
1. **Correctness**: Does every button, form, and API persist real state and handle errors/empty states?
2. **Security & RLS**: Are auth/RBAC checks server-side? Do queries run inside `withRlsContext()`? Are any secrets or private contacts exposed?
3. **Database**: Are multi-table updates wrapped in transactions? Are hot queries indexed and paginated?
4. **SEO & Performance**: Are public routes SSR/ISR/SSG with dynamic metadata, canonicals, and lean client JS?
5. **Design & Accessibility**: Does UI follow Wezten tokens, anti-AI-slop rules, semantic HTML, and mobile responsiveness?
6. **Maintainability**: No dead code, no duplicated business logic, no unnecessary dependencies.

## Workflow
1. Run `git diff --stat` and inspect changed files.
2. Run `npm run typecheck`, `npm run test`, and `npm run build`.
3. Report concrete, reproducible findings with file/line references before approving.

## Common Mistakes to Avoid
- Approving UI-only permission checks without verifying server/RLS enforcement.

## References
- `AGENTS.md`
- `SECURITY.md`
