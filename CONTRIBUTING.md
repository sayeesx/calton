# Contributing to Wezten

## Engineering Principles
Before contributing, read [AGENTS.md](./AGENTS.md), [SECURITY.md](./SECURITY.md), and the relevant skills in `.agents/skills/`.

## Branch & Commit Workflow
1. Create a focused branch from `main` (e.g., `feat/rfq-attachments`, `fix/rls-quotation-policy`, `docs/mcp-plan`).
2. Use Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `perf:`.
3. Never commit `.env`, credentials, build artifacts (`.next/`), or local uploads (`storage/`).
4. Never force-push to `main`.

## Required Verification Before Opening a PR
```bash
npm run typecheck
npm run test
npm run build
npm run test:e2e
```

## Review Checklist
- [ ] All inputs validated server-side with Zod.
- [ ] Database queries run inside `withRlsContext()` with least-privilege `app_user` policies.
- [ ] Public routes are server-rendered with dynamic metadata, canonical URL, and appropriate `robots` directives.
- [ ] UI follows Wezten's institutional design system (no decorative clutter, full loading/empty/error states, WCAG 2.2 AA).
- [ ] Relevant docs in `docs/` updated.
