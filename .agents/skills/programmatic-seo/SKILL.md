---
name: programmatic-seo
description: >-
  Governs scalable SEO templates for category, supplier directory, importer discovery, and corridor
  trade pages without creating thin or duplicate content. Activate when adding templated public routes.
---

# Programmatic SEO

## Purpose
Scale high-intent international B2B landing pages (e.g., `/categories/spices`, `/suppliers/india/spice-exporters`, `/buyers/uae/black-pepper-importers`, `/trade-intelligence/india/black-pepper`) while strictly preventing thin or spammy pages.

## Constraints
- Only index a programmatic page when it contains genuine, substantial, database-backed content (products, verified suppliers, sourced importers, or ingested trade statistics).
- Automatically emit `robots: { index: false, follow: true }` and exclude from XML sitemaps whenever a directory or corridor has zero backing records.
- Never auto-generate thousands of empty country × commodity × keyword combinations.
- Include real internal anchor links (`<Link>`) between related categories, HS codes, suppliers, and trade intelligence pages.

## Workflow
1. Define the canonical URL pattern (lowercase hyphenated slugs, no unnecessary query params).
2. Query real database records and check content sufficiency before setting `index: true`.
3. Add domain-specific value (HS code tables, provenance summaries, source attribution, last-updated dates).
4. Register non-empty routes in the appropriate segmented sitemap.

## Quality Checks
- Every indexed programmatic page provides distinct value to a human buyer or exporter.
- Sitemap trade/supplier URLs only output populated corridors.

## Common Mistakes to Avoid
- Generating keyword-stuffed boilerplate paragraphs across country combinations.

## References
- `docs/SEO.md`
- `src/app/sitemaps/trade.xml/route.ts`
