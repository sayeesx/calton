---
name: technical-seo
description: >-
  Manages technical SEO for Wezten including SSR HTML, dynamic metadata, canonicals, robots
  directives, XML sitemaps, and JSON-LD structured data. Activate when creating or updating public pages.
---

# Technical SEO

## Purpose
Ensure every eligible public product, category, supplier, buyer-discovery, trade-intelligence, and guide page is crawlable, indexable, and semantically structured for international B2B search.

## Constraints
- Public pages must render full meaningful HTML on the server without requiring client-side JS.
- Every indexable page requires unique `title`, `description`, `alternates.canonical`, Open Graph, semantic headings, `<Breadcrumbs />`, and valid JSON-LD where eligible.
- Set `robots: { index: false, follow: true }` on faceted filter/search/paginated URLs and empty pages; set `noindex, nofollow` on `/login`, `/register`, `/dashboard/*`, and `/admin/*`.
- Never fabricate `Offer` prices, availability, reviews, or ratings in JSON-LD.
- Record permanent 301 redirects in `slug_redirects` when public slugs change.

## Workflow
1. Implement `generateMetadata()` dynamically from database records.
2. Emit appropriate JSON-LD via `<JsonLd />` (`Product`, `BreadcrumbList`, `Article`).
3. Ensure new public entities appear in the matching segmented XML sitemap under `src/app/sitemaps/`.
4. Verify `/robots.txt`, `/sitemap.xml`, canonical tags, and JSON-LD in Playwright E2E tests.

## Quality Checks
- Zero duplicate titles/descriptions across public routes.
- Only verified public suppliers and published products appear in XML sitemaps.

## Common Mistakes to Avoid
- Indexing `/products?q=...` or empty filter combinations.
- Leaving draft or unverified supplier profiles indexable.

## References
- `docs/SEO.md`
- `src/app/robots.ts`
- `src/app/sitemap.xml/route.ts`
