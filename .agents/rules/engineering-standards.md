---
trigger: always_on
description: Mandatory engineering, security, anti-AI-slop, and verification rules for Wezten.
---

# Wezten Non-Negotiable Engineering Standards

1. **Brand**: The website and platform name is **Wezten** (never hardcode legacy names; read `SITE_NAME` from `src/lib/env.ts`).
2. **Real Functionality Only**: No dead buttons, no dead links, no mocked persistence presented as live, no fabricated business/trade data, no fake ratings or testimonials.
3. **Security First**:
   - Enforce auth (`requireUser` / `requireRole`) and PostgreSQL RLS (`withRlsContext`) server-side.
   - Never expose secrets, `DATABASE_ADMIN_URL`, `SESSION_SECRET`, or service-role keys to clients or git commits.
   - Validate all inputs with Zod and rate-limit sensitive endpoints.
4. **Architecture Discipline**:
   - Maintain a clean modular monolith in Next.js 15 App Router + PostgreSQL 16 + Drizzle ORM.
   - Server Components by default; Client Components only for interactive leaves.
   - Do not add Redis, Kafka, Kubernetes, or microservices without proven need.
5. **Wezten Blue Design System**:
   - Shopify-inspired high-contrast B2B design using Electric Blue (`#2563EB`), Royal Blue (`#1D4ED8`), Sky Blue (`#38BDF8`), Deep Ocean (`#041229`), and Black (`#000000`) with Inter font (zero green accents).
   - Respect `prefers-reduced-motion`, keep public routes brutally optimized for desktop and mobile browsers, and include loading, empty, error, and success states on every interactive workflow.
6. **Verification Gate**:
   - Never ignore TypeScript errors or disable security checks to pass a build.
   - Verify changes with `npm run typecheck`, `npm run test`, and `npm run build` (plus `npm run test:e2e` for UI/workflow changes).
