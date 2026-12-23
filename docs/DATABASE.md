# Wezten — Database Architecture

## Engine & ORM
- **PostgreSQL 16** with **Drizzle ORM** (`src/db/schema/`).
- SQL migrations live in `src/db/migrations/` and are applied alongside `src/db/rls.sql` via `npm run db:migrate`.

## Schema Domains (39 Tables)
1. **Identity & Access**: `users`, `user_roles`, `sessions`, `email_verification_tokens`, `password_reset_tokens`, `companies`, `company_members`, `supplier_profiles`, `buyer_profiles`, `company_verifications`, `verification_documents`, `notifications`, `audit_logs`.
2. **Geography & Taxonomy**: `countries`, `regions`, `product_categories`, `product_subcategories`, `hs_codes`.
3. **Module 1 (Catalogue)**: `products`, `product_images`, `product_certifications`, `product_availability`, `slug_redirects`.
4. **Module 2 (Importer Discovery)**: `importers`, `importer_products`.
5. **Module 3 (Trade Intelligence)**: `trade_data_sources`, `trade_statistics`, `trade_ingestion_runs`.
6. **Modules 4 & 5 (Commerce & Messaging)**: `rfqs`, `rfq_attachments`, `quotations`, `quotation_attachments`, `saved_suppliers`, `conversations`, `conversation_participants`, `messages`, `message_attachments`, `message_reports`, `enquiries`.

## Row-Level Security (RLS)
- `src/db/rls.sql` provisions non-superuser role `app_user` and enables `FORCE ROW LEVEL SECURITY` on all tenant/private tables.
- Cross-table policy checks (`rfqs` ↔ `quotations` ↔ `companies`) use `SECURITY DEFINER` helper functions to eliminate PostgreSQL RLS recursion cycles.
- Verified by `tests/integration/rls-and-workflows.test.ts`.
