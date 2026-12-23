---
name: accessibility
description: >-
  Enforces WCAG 2.2 AA accessibility including semantic HTML, keyboard navigation, form labels,
  focus states, and contrast across Wezten. Activate when building or reviewing UI components.
---

# Accessibility (WCAG 2.2 AA)

## Purpose
Ensure every public page and authenticated trading portal is fully usable via keyboard, screen readers, and assistive technologies.

## Constraints
- Use semantic landmarks (`<header>`, `<nav aria-label="...">`, `<main>`, `<article>`, `<footer>`) and a single `<h1>` per page with ordered heading levels.
- Every form control must have an explicit `<label htmlFor="...">` or `aria-label`.
- Error banners must use `role="alert"`.
- Maintain >= 4.5:1 text contrast (normal text) and >= 3:1 (large text / UI controls).
- Never remove `:focus-visible` outlines without providing a high-contrast replacement.

## Workflow
1. Verify semantic HTML structure and heading hierarchy.
2. Check all images have descriptive `alt` text (or `alt=""` if purely decorative).
3. Test keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Escape`) across forms, tabs, and dialogs.
4. Confirm interactive controls use `<button>` or `<a href>` (never clickable `<div>` elements).

## Quality Checks
- All form inputs are programmatically associated with labels.
- Breadcrumbs use `<nav aria-label="Breadcrumb">` with `aria-current="page"`.

## Common Mistakes to Avoid
- Using placeholder text as a substitute for `<label>`.
- Low-contrast grey text on light grey surfaces.

## References
- `src/components/ui/`
- `src/components/layout/breadcrumbs.tsx`
