# Wezten — Web Performance Standards

## Targets
- **Core Web Vitals**: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1.
- **Lighthouse**: Performance >= 95, SEO >= 95, Accessibility >= 95, Best Practices >= 95 on representative public pages.

## Measured Baseline (Next.js Production Build)
- Shared First Load JS: `103 kB`
- Public SEO pages (`/`, `/products`, `/suppliers`, `/buyers`, `/categories/[slug]`, `/guides/[slug]`): `106 kB` First Load JS (`170–199 B` route-specific JS).
- Trade Intelligence page (with Recharts): `213 kB` (chart bundle strictly isolated to `/trade-intelligence`).

## Engineering Practices
- Server Components by default; zero client JS for public search/filter forms (`<form method="GET">`).
- `Inter` loaded via `next/font/google` (`display: "swap"`).
- Modern image formats (`image/avif`, `image/webp`) and immutable cache headers (`max-age=31536000, immutable`) for public product media.
- Hybrid caching: SSG for guides, ISR (`revalidate`) for homepage/categories/suppliers, `s-maxage=300` for `/api/trade`, and `private, no-store` for authenticated portals.
- Composite PostgreSQL indexes and bounded pagination on all list queries.
