# Wezten — Environment Variables

Copy `.env.example` to `.env`. Never commit `.env` or live credentials.

| Variable | Required | Default | Description |
|---|---|---|---|
| `NEXT_PUBLIC_APP_NAME` | No | `Wezten` | Public website and brand name |
| `NEXT_PUBLIC_SITE_URL` | Yes | `http://localhost:3000` | Canonical origin for SEO metadata, JSON-LD, and sitemaps |
| `DATABASE_URL` | Yes | — | Runtime PostgreSQL URL using non-superuser `app_user` (RLS enforced) |
| `DATABASE_ADMIN_URL` | CLI only | — | Owner PostgreSQL URL used only by `db:migrate`, `db:seed`, and `ingest` |
| `AUTH_PROVIDER` | No | `postgres` | `postgres` (built-in session auth) or `supabase` |
| `SESSION_SECRET` | Yes | — | Minimum 32-char secret for session signing |
| `STORAGE_PROVIDER` | No | `local` | `local`, `r2`, or `supabase` |
| `LOCAL_STORAGE_DIR` | No | `./storage` | Local dev upload folder |
| `UN_COMTRADE_API_KEY` | No | — | Optional UN Comtrade v1 API key (public preview fallback available) |
| `USDA_FAS_API_KEY` | No | — | Optional free `api.data.gov` key for USDA FAS |
