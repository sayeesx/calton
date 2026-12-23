---
name: error-handling-and-logging
description: >-
  Defines structured logging, safe client error responses, secret redaction, and audit trails for
  Wezten. Activate when implementing error handling, logging, or monitoring.
---

# Error Handling & Logging

## Purpose
Provide actionable server diagnostics and audit trails without ever leaking sensitive credentials, personal data, or internal SQL stack traces to clients.

## Constraints
- Never log passwords, session cookies, reset tokens, `DATABASE_URL`, or API keys.
- Return clean, user-friendly JSON errors from APIs (`{ error: "..." }`) and keep detailed context in server logs.
- Use `logAuditEvent()` (`src/lib/audit.ts`) for security-relevant events (auth, verification, RFQ/quotation transitions, message reports, trade ingestions).
- Provide clean 404 (`src/app/not-found.tsx`) and inline form error states (`role="alert"`).

## Workflow
1. Catch `AuthError` distinctly to preserve `401`/`403` status codes.
2. Map Zod validation errors to `400` with field-level messages.
3. Log unexpected 500 errors server-side with route context and safe metadata.

## Quality Checks
- No unhandled promise rejections in Route Handlers or CLI scripts.
- Audit log entries are readable only by administrators under RLS.

## Common Mistakes to Avoid
- Returning raw `err.stack` or PostgreSQL constraint strings directly to the browser.

## References
- `src/lib/audit.ts`
- `src/app/not-found.tsx`
