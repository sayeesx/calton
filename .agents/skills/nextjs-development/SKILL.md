---
name: nextjs-development
description: >-
  Guides Next.js 15 App Router development, React Server Components, hybrid rendering (SSR/SSG/ISR),
  and Route Handlers for Wezten. Activate when creating or modifying pages, layouts, or API routes.
---

# Next.js 15 App Router Development

## Purpose
Deliver fast, SEO-indexable server-rendered HTML by default and strictly isolate client-side JavaScript to interactive components.

## Constraints
- Default every page and layout to a **React Server Component**. Add `"use client"` only to leaf interactive components (forms, charts, messaging composer).
- Use `SSG` (`generateStaticParams`) for static editorial guides (`/guides/[slug]`), `ISR` (`revalidate`) for stable catalogue/category pages, and `SSR` (`no-store`) for authenticated dashboards and filtered search.
- Sibling dynamic route segments at the same directory level must use identical parameter names (e.g. `suppliers/[slug]` and `suppliers/[slug]/[category]`).
- Never expose server-only environment variables or database clients to client bundles.

## Workflow
1. Determine rendering strategy (SSG, ISR, or SSR) and cache headers before writing the route.
2. Implement `generateMetadata()` with canonical URLs and robots directives for public routes.
3. Fetch data directly in Server Components using `withRlsContext()`.
4. Run `npm run typecheck` and `npm run build` to inspect route bundle sizes and static/dynamic classification.

## Quality Checks
- Public pages render full meaningful HTML with JavaScript disabled.
- First Load JS on public SEO routes stays lean (~100–130 kB).
- Private `/dashboard/*` and `/admin/*` routes emit `Cache-Control: private, no-store` and `noindex`.

## Common Mistakes to Avoid
- Wrapping entire pages in `"use client"` just to render one form or filter.
- Fetching internal `/api/*` endpoints over HTTP from Server Components instead of querying the DB directly.

## References
- `next.config.ts`
- `docs/ARCHITECTURE.md`
- `docs/PERFORMANCE.md`
