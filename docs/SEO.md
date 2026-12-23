# Wezten — Technical & Programmatic SEO

## Indexable URL Architecture
- `/`, `/about`, `/contact`, `/guides`, `/guides/[slug]`
- `/products`, `/products/[slug]`, `/categories/[slug]`
- `/suppliers`, `/suppliers/[slug]`, `/suppliers/[slug]/[category]`
- `/buyers`, `/buyers/[country]/[slug]`
- `/trade-intelligence`, `/trade-intelligence/[country]/[commodity]`

## Crawl & Indexation Controls
- **Server-Rendered HTML**: All public routes deliver complete HTML without client-side JS.
- **Dynamic Metadata**: `generateMetadata()` creates unique titles, descriptions, canonicals, and Open Graph tags per record.
- **Noindex Rules**:
  - Faceted filter/search/paginated URLs emit `noindex, follow` with clean canonicals.
  - Unverified suppliers, unpublished products, and empty corridor/directory pages emit `noindex` and are omitted from XML sitemaps.
  - `/login`, `/register`, `/dashboard/*`, and `/admin/*` emit `noindex, nofollow`.
- **301 Redirects**: Product slug updates write to `slug_redirects` and trigger `permanentRedirect()`.
- **XML Sitemaps & Robots**: `/robots.txt` + `/sitemap.xml` index linking `/sitemaps/categories.xml`, `/sitemaps/products.xml`, `/sitemaps/suppliers.xml`, and `/sitemaps/trade.xml`.
- **Structured Data (JSON-LD)**: `Organization`, `WebSite`, `BreadcrumbList`, `Product` (`Offer` only when genuine pricing exists), and `Article`.
