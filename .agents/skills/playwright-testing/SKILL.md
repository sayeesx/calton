---
name: playwright-testing
description: >-
  Guides browser automation, multi-actor E2E workflows, SEO verification, and visual checks in
  Playwright for Wezten. Activate when testing end-to-end user journeys or regressions.
---

# Playwright E2E Testing

## Purpose
Verify real browser journeys across public SEO routes and authenticated Supplier, Buyer, and Admin sessions against the compiled production server.

## Constraints
- Test against `npm run build` + `npm run start` (`playwright.config.ts`) to catch production-only routing, SSR, and caching issues.
- Use isolated `browser.newContext()` sessions for simultaneous multi-actor tests (Supplier + Buyer + Admin).
- Use resilient semantic locators (`getByRole`, `getByLabel`, `#id`) to avoid strict-mode locator collisions.
- Verify SEO artifacts (`/robots.txt`, `/sitemap.xml`, canonical tags, JSON-LD) alongside interactive workflows.

## Workflow
1. Build production bundle (`npm run build`).
2. Run `npm run test:e2e`.
3. Inspect failure traces/screenshots in `test-results/` if a test fails, fix root cause, and re-run.

## Quality Checks
- Unauthenticated visitors are redirected from `/dashboard/*` and `/admin` to `/login` and receive `401` on protected APIs.
- Complete Supplier → Admin Verify → Buyer RFQ → Quotation → Accept → Messaging flow passes end-to-end.

## Common Mistakes to Avoid
- Using brittle CSS selectors or arbitrary `waitForTimeout` sleeps instead of Playwright web-first assertions.

## References
- `playwright.config.ts`
- `tests/e2e/marketplace.spec.ts`
- `docs/TESTING.md`
