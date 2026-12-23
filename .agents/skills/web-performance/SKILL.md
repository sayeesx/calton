---
name: web-performance
description: >-
  Optimizes Core Web Vitals (LCP <= 2.5s, INP <= 200ms, CLS <= 0.1), bundle sizes, caching, and
  PostgreSQL query speed for Wezten. Activate when auditing performance or adding heavy libraries.
---

# Web Performance

## Purpose
Keep Wezten fast across global networks (India, GCC, Europe) by minimizing client JS, optimizing queries, and applying proper HTTP/ISR caching.

## Constraints
- Target LCP <= 2.5s, INP <= 200ms, CLS <= 0.1, and Lighthouse Performance/SEO/Accessibility >= 95 on representative public pages.
- Keep public route First Load JS lean (~100–130 kB); isolate heavy client libraries (e.g. Recharts) strictly to pages that render charts.
- Never fetch external trade APIs synchronously on page requests; read cached/ingested PostgreSQL data instead.
- Never cache private or user-specific pages publicly (`Cache-Control: private, no-store`).

## Workflow
1. Inspect route bundle sizes via `npm run build`.
2. Verify composite indexes exist for filtered/sorted SQL queries and paginate all list queries.
3. Configure `revalidate` on stable public pages and `s-maxage` on public read APIs (`/api/trade`).
4. Load Inter via `next/font/google` with `display: "swap"` to prevent layout shift.

## Quality Checks
- No N+1 queries on marketplace, directory, or dashboard pages.
- Explicit `width`/`height` or `aspect-*` classes on all images to keep CLS near 0.

## Common Mistakes to Avoid
- Importing entire icon packs or chart libraries into shared root layouts.

## References
- `docs/PERFORMANCE.md`
- `next.config.ts`
