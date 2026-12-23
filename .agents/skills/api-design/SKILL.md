---
name: api-design
description: >-
  Defines consistent REST API contracts, Zod validation, pagination, filtering, and HTTP semantics
  for Wezten Route Handlers. Activate when designing or updating `/api/*` endpoints.
---

# API Design

## Purpose
Provide predictable, well-documented, strongly validated HTTP APIs for Wezten portals and integrations.

## Constraints
- Use resource-oriented REST paths under `src/app/api/` with standard HTTP verbs (`GET`, `POST`, `PATCH`, `DELETE`).
- Validate query parameters and JSON payloads with Zod; clamp `page` (>= 1) and `pageSize` (1–50).
- Return consistent JSON error payloads: `{ "error": "Human-readable message", "details"?: ... }`.
- Set explicit `Cache-Control` headers: public read endpoints may use `s-maxage`, private endpoints must never be cached publicly.

## Workflow
1. Define request/response schemas in Zod.
2. Enforce auth, rate limits, and RLS context.
3. Return `201` on creation, `200` on read/update, `400/401/403/404/409/429` on client errors.
4. Update `docs/API.md` when adding or changing endpoints.

## Quality Checks
- Every filter parameter is parameterized and safe against SQL injection.
- Sensitive fields (password hashes, session tokens, private contact info for guests) are never serialized.

## Common Mistakes to Avoid
- Returning `200 OK` with `{ error: "..." }` instead of proper HTTP error status codes.
- Returning unbounded lists without `limit` / pagination.

## References
- `docs/API.md`
