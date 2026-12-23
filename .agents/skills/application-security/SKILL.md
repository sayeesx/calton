---
name: application-security
description: >-
  Enforces OWASP Top 10 protections, secure sessions, input validation, rate limiting, CSRF/XSS/IDOR
  prevention, and secrets hygiene across Wezten. Activate before merging any sensitive feature.
---

# Application Security

## Purpose
Protect Wezten accounts, private trade negotiations, commercial documents, and API endpoints against common web vulnerabilities.

## Constraints
- Never hardcode secrets, API keys, or credentials in code, tests, or documentation; keep `.env` in `.gitignore`.
- Enforce authentication (`requireUser`) and role checks (`requireRole`) on the server—never rely on hidden UI buttons.
- Use parameterized Drizzle queries (SQLi prevention), Zod validation, scrypt password hashing, `HttpOnly`/`SameSite=Lax`/`Secure` cookies, and security headers in `next.config.ts`.
- Rate-limit auth, messaging, RFQ, enquiry, and upload endpoints.
- Prevent IDOR by scoping every read/write inside `withRlsContext()` and checking company ownership.

## Workflow
1. Review auth, RBAC, and RLS coverage for every new route.
2. Validate all user inputs and file uploads server-side.
3. Run `npm audit` and secret scanning before releases.
4. Add negative tests verifying unauthorized callers receive `401`/`403` or empty RLS results.

## Quality Checks
- No secret keys exposed in `NEXT_PUBLIC_*` variables or client bundles.
- Audit log entries recorded for sensitive actions.

## Common Mistakes to Avoid
- Logging raw request bodies containing passwords or session tokens.
- Returning database error messages directly in HTTP responses.

## References
- `SECURITY.md`
- `docs/SECURITY.md`
- `src/lib/auth.ts`
