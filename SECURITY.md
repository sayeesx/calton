# Security Policy & Baseline — Wezten

This document defines the mandatory security controls, verification checklist, and known coverage boundaries for **Wezten**.

---

## 1. Authentication
- **Password Storage**: Passwords are hashed using Node.js `crypto.scrypt` with unique 16-byte random salts and verified with `crypto.timingSafeEqual` (`src/lib/auth.ts`).
- **Session Management**: Sessions are stored as SHA-256 token hashes in PostgreSQL (`sessions`) and transmitted exclusively via `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookies (`wezten_session`).
- **Account Recovery Safeguards**: Email verification (`email_verification_tokens`) and password reset (`password_reset_tokens`) tokens are single-use, time-bounded, and stored hashed. Completing a password reset invalidates all existing sessions for that user.
- **Role-Based Access Control**: Roles (`public`, `supplier`, `buyer`, `admin`) are persisted in `users.primary_role` and `user_roles`.

## 2. Authorisation
- All protected Route Handlers enforce server-side checks via `requireUser()` and `requireRole([...])`.
- Protected portals (`/dashboard/supplier`, `/dashboard/buyer`, `/admin`) verify session and role on the server before rendering and redirect unauthenticated users to `/login`.
- Frontend-only role hiding is never treated as a security boundary.
- Cross-account and cross-organisation isolation is verified via automated PostgreSQL RLS tests (`tests/integration/rls-and-workflows.test.ts`).

## 3. Database Security & Row-Level Security (RLS)
- Every exposed tenant/private table (`companies`, `verification_documents`, `products`, `rfqs`, `quotations`, `conversations`, `messages`, `enquiries`, `notifications`, `audit_logs`) has `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` enabled in `src/db/rls.sql`.
- Runtime database access (`DATABASE_URL`) connects as the non-superuser `app_user` role; transaction-scoped settings (`app.current_user_id`, `app.current_user_role`, `app.current_company_id`) are set on every request via `withRlsContext()`.
- `DATABASE_ADMIN_URL` and `SUPABASE_SERVICE_ROLE_KEY` are restricted strictly to CLI migrations, seeding, and backend system scripts—never exposed to client bundles.

## 4. API Security
- **Input Validation**: Every Route Handler validates request bodies and query parameters with **Zod** schemas before touching the database.
- **SQL Injection Prevention**: All queries use Drizzle ORM parameterized statements.
- **Rate Limiting**: Sliding-window rate limiting (`src/lib/rate-limit.ts`) protects `/api/auth/register`, `/api/auth/login`, `/api/auth/reset-password`, `/api/rfqs`, `/api/enquiries`, `/api/conversations`, `/api/conversations/[id]/messages`, and `/api/uploads`.
- **Safe Error Responses**: Internal stack traces and raw SQL constraint errors are never returned to clients.
- **Security Headers** (`next.config.ts`): `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Cache-Control: private, no-store` on `/dashboard/*` and `/admin/*`.

## 5. File Uploads & Attachments
- Uploads (`src/lib/storage.ts`) enforce explicit MIME allowlists (`image/jpeg`, `image/png`, `image/webp`, `image/avif` up to 5 MB; `application/pdf`, `text/csv`, `.xlsx`, images up to 10 MB).
- Files are stored under generated UUID keys with normalized path-traversal checks (`../` rejected).
- Sensitive documents (`private/verifications`, `private/rfqs`, `private/quotations`, `private/messages`) are segregated from public product images and require authentication on `/api/files/private/*` (or short-lived signed URLs in Cloudflare R2 / Supabase Storage).
- Uploaded verification documents always default to `verified_by_admin = false` until an administrator explicitly approves them.

## 6. Secrets Management
- All secrets live in environment variables; `.env` and `.env*.local` are gitignored.
- `.env.example` contains placeholder values only.
- Never paste credentials, personal access tokens, or API keys into chat, source code, commits, or documentation.

## 7. Supply Chain Security
- Minimize dependencies and avoid abandoned or unmaintained packages.
- Commit `package-lock.json` for deterministic installs.
- Run `npm audit` regularly and review high/critical advisories before production releases.

## 8. Pre-Release Security Verification & Coverage Limitations

Before each production release, run:
1. `npm audit --omit=dev` (dependency vulnerability review)
2. Secret scan across tracked files (ensure zero `.env` or live keys committed)
3. `npm run test` (verifies PostgreSQL RLS isolation, password hashing, rate limiting, and cross-tenant isolation)
4. `npm run test:e2e` (verifies unauthenticated redirects, `401` on admin APIs, and multi-actor permissions)

### Known Coverage Limitations (Documented Honestly)
- **In-memory Rate Limiter**: `src/lib/rate-limit.ts` is per-process in memory; in multi-instance horizontal deployments, replace with a shared store (e.g., Cloudflare WAF Rate Limiting rules or PostgreSQL-backed counters).
- **MIME Magic-Byte Inspection**: Current upload validation checks `File.type` and size; before public production launch, add binary magic-byte sniffing and optional antivirus scanning on private document uploads.
- **Email Delivery**: Verification and password-reset tokens are generated and stored hashed in PostgreSQL, ready to connect to an authenticated transactional email provider (e.g., Cloudflare Email Service / Resend / Postmark) in production.
- Passing automated checks reduces risk but does not guarantee absolute security; periodic manual security reviews and penetration testing are recommended prior to handling high-value commercial traffic.
