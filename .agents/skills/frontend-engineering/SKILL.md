---
name: frontend-engineering
description: >-
  Guides React 19 component architecture, form handling, state management, and loading/empty/error
  states for Wezten UI. Activate when building pages, dashboards, tables, or forms.
---

# Frontend Engineering

## Purpose
Build modular, accessible, resilient UI components with complete loading, empty, error, and success states.

## Constraints
- Keep components focused and composable; avoid giant monolithic files with mixed data fetching and presentation.
- Prefer native HTML `<form method="GET">` for public search/filter pages so filtering works without JS and produces shareable URLs.
- Every interactive form must disable submit buttons during submission, show inline validation/server errors (`role="alert"`), and display clear success feedback.
- Never render buttons or links that do nothing.

## Workflow
1. Reuse primitives from `src/components/ui/` (`Button`, `Card`, `Badge`, `Input`, `Select`, `Textarea`, `Label`).
2. Keep data fetching in Server Components and pass typed serializable props to Client Components.
3. Implement explicit empty states with helpful next actions (never blank screens).
4. Verify keyboard focus, mobile layout, and real API persistence.

## Quality Checks
- Zero console errors or React hydration mismatches.
- Every button triggers a verified action or navigation.

## Common Mistakes to Avoid
- Using `useEffect` to fetch public initial page data that belongs in a Server Component.
- Omitting error and empty states on dashboard tables.

## References
- `src/components/ui/`
- `docs/ARCHITECTURE.md`
