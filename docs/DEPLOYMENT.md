# Wezten — Deployment & Cost Optimization

## Low-Cost Production Architecture
1. **PostgreSQL & Auth**: **Supabase Free Tier** (500 MB DB, 50k MAU, native RLS, no credit card required). Apply `npm run db:migrate` against `DATABASE_ADMIN_URL` and set runtime `DATABASE_URL` to the non-superuser `app_user` role.
2. **Object Storage**: **Cloudflare R2** (10 GB free, zero egress) or **Supabase Storage** (1 GB free).
3. **CDN, DNS & WAF**: **Cloudflare Free Plan** for SSL, DDoS protection, and edge caching.
4. **Next.js Runtime**:
   - **Recommended**: Vercel Hobby (free, full Next.js 15 Node runtime for `pg` TCP pooling) or Docker Node container behind Cloudflare DNS.
   - **Cloudflare Workers (OpenNext)**: Requires `nodejs_compat`, Cloudflare Hyperdrive or HTTP Postgres driver, and `STORAGE_PROVIDER=r2`.

## Production Release Commands
```bash
npm run db:migrate
npm run db:seed
npm run build
npm run start
```
