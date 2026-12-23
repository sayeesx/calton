---
name: anti-ai-slop-design
description: >-
  Enforces institutional, restrained B2B UI/UX design for Wezten and prevents generic AI-generated
  aesthetics. Activate whenever designing or modifying any page, component, or visual layout.
---

# Anti-AI-Slop Design Standards (Wezten)

## Purpose
Ensure Wezten looks and behaves like a serious international agricultural trading platform—inspired by Linear, Stripe, Attio, Ramp, Faire, Alibaba B2B, and Bloomberg—not a generic marketing template.

## Constraints
- **No decorative clutter**: Avoid rainbow gradients, glassmorphism, neon glows, floating animations, decorative stock icons, or repetitive identical card grids on every page.
- **Restrained institutional palette**: Deep Forest Green (`#143D2B`), Slate Navy (`#0F1F33`), crisp white & `#F8FAFC` surfaces, Muted Emerald (`#1F7A54`) accents, 1px `slate-200` borders.
- **High scanability**: Prefer structured tables, clear specification key-value rows, purposeful filters, and concise headings over oversized hero text and empty marketing copy.
- **Trustworthy content**: Never use Lorem Ipsum, fake testimonials, fake star ratings, fake partner logos, or fabricated trade metrics. Clearly badge any sample demonstration records.

## Workflow
1. Define the primary commercial task of the screen (discover product, compare quotes, verify company, inspect trade series).
2. Choose the highest-clarity layout: specification tables for product details, dense tables for RFQs/quotations/trade stats, split-pane inbox for messaging.
3. Verify desktop and mobile layouts intentionally (not just shrunk grids).
4. Remove any visual element that does not directly serve user comprehension or action.

## Quality Checks
- Clear typographic hierarchy (Inter font, tabular numbers for prices/volumes/HS codes).
- Zero fake social proof or meaningless animations.
- Every badge conveys real status or data provenance.

## Common Mistakes to Avoid
- Turning data-heavy B2B workflows into marketing landing pages.
- Sacrificing LCP/INP performance for visual effects.

## References
- `tailwind.config.ts`
- `src/app/globals.css`
