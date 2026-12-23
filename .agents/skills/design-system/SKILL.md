---
name: design-system
description: >-
  Maintains consistent design tokens, colour palette, typography, spacing, borders, and component
  states across Wezten. Activate when styling components or extending Tailwind tokens.
---

# Design System (Wezten)

## Purpose
Keep visual styling consistent across public SEO pages and authenticated Supplier, Buyer, and Admin portals.

## Tokens
- **Primary**: `forest-700` (`#143D2B`), hover `forest-800` (`#0F2E20`), tint `forest-50` (`#EEF6F2`)
- **Secondary**: `navy-900` (`#0F1F33`), muted text `navy-600` / `navy-500`
- **Accent**: `forest-500` (`#1F7A54`)
- **Surfaces**: `surface` (`#FFFFFF`), `surface-subtle` (`#F8FAFC`), `surface-muted` (`#F1F5F9`)
- **Typography**: `Inter` via `next/font/google` (`--font-inter`), `font-mono` for HS codes, RFQ references, and audit IDs
- **Borders & Shadows**: 1px `border-slate-200`, subtle card shadow `0 1px 2px rgba(15,31,51,0.04)`, consistent `rounded-md` / `rounded-lg`

## Workflow
1. Use existing primitives in `src/components/ui/` before creating new styled elements.
2. Use shared utility classes (`.container-page`, `.data-table-th`, `.data-table-td`) from `src/app/globals.css`.
3. Map statuses consistently to `Badge` variants: `success` (verified/accepted), `warning` (pending/sample), `danger` (rejected/withdrawn), `info` (submitted/public source), `navy` (HS codes/RFQ refs).

## Quality Checks
- No arbitrary hex codes scattered across components when a Tailwind token exists.
- Focus rings (`focus-visible:ring-2 focus-visible:ring-forest-500`) remain visible on all interactive controls.

## Common Mistakes to Avoid
- Mixing inconsistent padding scales or border radii across sibling cards and tables.

## References
- `tailwind.config.ts`
- `src/app/globals.css`
- `src/components/ui/`
