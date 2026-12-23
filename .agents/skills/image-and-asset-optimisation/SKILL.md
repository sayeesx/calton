---
name: image-and-asset-optimisation
description: >-
  Governs modern image formats (AVIF/WebP), responsive dimensions, compression, lazy loading, and
  CDN caching for Wezten product and asset media. Activate when handling images or static assets.
---

# Image & Asset Optimisation

## Purpose
Serve crisp agricultural product imagery with minimal payload size and zero Cumulative Layout Shift (CLS).

## Constraints
- Enable `image/avif` and `image/webp` in `next.config.ts`.
- Enforce maximum upload size (5 MB for images) and allowlisted MIME types (`image/jpeg`, `image/png`, `image/webp`, `image/avif`) in `src/lib/storage.ts`.
- Always specify explicit `width`/`height` attributes or fixed `aspect-[4/3]` containers and meaningful `alt` text.
- Serve public product images with immutable browser/CDN cache headers (`public, max-age=31536000, immutable`).

## Workflow
1. Upload product images through `/api/uploads` into `public/products` namespace.
2. Store `storageKey`, `url`, `altText`, `width`, and `height` in `product_images`.
3. Use Cloudflare R2 (or Supabase Storage) in production rather than local disk.

## Quality Checks
- No raw unresized multi-megabyte hero images blocking LCP.
- Every product image has descriptive `altText`.

## Common Mistakes to Avoid
- Serving private verification documents from a public image bucket.

## References
- `next.config.ts`
- `src/lib/storage.ts`
- `docs/PERFORMANCE.md`
