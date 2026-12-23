---
name: responsive-design
description: >-
  Guides mobile-first responsive layouts, data table scrolling, navigation behavior, and touch
  targets across Wezten. Activate when creating or adjusting page layouts and dashboards.
---

# Responsive Design

## Purpose
Ensure Wezten's public marketplace and authenticated dashboards work smoothly on mobile (375px), tablet (768px), and desktop (1280px+) viewports.

## Constraints
- Build mobile-first with Tailwind breakpoints (`sm:`, `md:`, `lg:`).
- Wrap wide data tables (trade statistics, quotations, audit logs) in `overflow-x-auto` containers so pages never horizontally overflow.
- Keep primary buttons and touch controls at least `h-10` (40px) on mobile forms.
- Stack split-pane layouts (product detail + supplier sidebar, messaging inbox + thread) cleanly into vertical flows on small screens.

## Workflow
1. Design single-column mobile hierarchy first, then expand grids at `md:` and `lg:`.
2. Check navigation wrapping, filter bar stacking, and table scrollability.
3. Verify at mobile and desktop viewports with Playwright.

## Quality Checks
- Zero unintended horizontal page scroll on 375px viewports.
- All primary actions remain reachable without hover-only menus.

## Common Mistakes to Avoid
- Fixed-width tables or charts breaking mobile containers.
- Hiding critical portal actions inside desktop-only columns.

## References
- `src/app/globals.css`
- `docs/TESTING.md`
