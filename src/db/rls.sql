-- ============================================================================
-- PostgreSQL Role & Row-Level Security (RLS) Configuration
-- Enforces tenant and role isolation at the database level for `app_user`.
-- Compatible with both local PostgreSQL 16 and Supabase PostgreSQL.
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'app_user') THEN
    CREATE ROLE app_user LOGIN PASSWORD 'app_user_dev_password' NOSUPERUSER NOCREATEDB NOCREATEROLE;
  END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO app_user;

-- Helper functions reading transaction-local session context
CREATE OR REPLACE FUNCTION app_current_user_id() RETURNS uuid AS $$
  SELECT NULLIF(current_setting('app.current_user_id', true), '')::uuid;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION app_current_role() RETURNS text AS $$
  SELECT COALESCE(NULLIF(current_setting('app.current_user_role', true), ''), 'public');
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION app_current_company_id() RETURNS uuid AS $$
  SELECT NULLIF(current_setting('app.current_company_id', true), '')::uuid;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION app_is_admin() RETURNS boolean AS $$
  SELECT app_current_role() = 'admin';
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION app_is_company_member(target_company_id uuid) RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM company_members cm
    WHERE cm.company_id = target_company_id
      AND cm.user_id = app_current_user_id()
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION app_is_rfq_buyer(target_rfq_id uuid) RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM rfqs r
    WHERE r.id = target_rfq_id
      AND app_is_company_member(r.buyer_company_id)
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION app_supplier_has_quoted_rfq(target_rfq_id uuid) RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM quotations q
    WHERE q.rfq_id = target_rfq_id
      AND app_is_company_member(q.supplier_company_id)
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION app_has_open_rfq_for_buyer(target_company_id uuid) RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM rfqs r
    WHERE r.buyer_company_id = target_company_id
      AND r.status IN ('published', 'open', 'quotation_received', 'negotiating')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION app_has_shared_conversation(company_a uuid, is_buyer_side boolean) RETURNS boolean AS $$
  SELECT CASE
    WHEN is_buyer_side THEN EXISTS (
      SELECT 1 FROM conversations c
      WHERE c.buyer_company_id = company_a AND app_is_company_member(c.supplier_company_id)
    )
    ELSE EXISTS (
      SELECT 1 FROM conversations c
      WHERE c.supplier_company_id = company_a AND app_is_company_member(c.buyer_company_id)
    )
  END;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION app_supplier_quoted_buyers_rfq(target_supplier_company_id uuid) RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM quotations q
    JOIN rfqs r ON r.id = q.rfq_id
    WHERE q.supplier_company_id = target_supplier_company_id
      AND app_is_company_member(r.buyer_company_id)
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION app_is_public_verified_company(target_company_id uuid) RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM companies c
    WHERE c.id = target_company_id
      AND c.is_public = true
      AND c.verification_status = 'verified'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ----------------------------------------------------------------------------
-- COMPANIES
-- ----------------------------------------------------------------------------
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS companies_select_policy ON companies;
CREATE POLICY companies_select_policy ON companies FOR SELECT USING (
  app_is_admin()
  OR (is_public = true AND verification_status = 'verified')
  OR app_is_company_member(id)
  OR (
    app_current_role() = 'supplier' AND (
      app_has_open_rfq_for_buyer(id)
      OR app_has_shared_conversation(id, true)
    )
  )
  OR (
    app_current_role() = 'buyer' AND (
      app_supplier_quoted_buyers_rfq(id)
      OR app_has_shared_conversation(id, false)
    )
  )
);

DROP POLICY IF EXISTS companies_insert_policy ON companies;
CREATE POLICY companies_insert_policy ON companies FOR INSERT WITH CHECK (
  app_current_user_id() IS NOT NULL
);

DROP POLICY IF EXISTS companies_update_policy ON companies;
CREATE POLICY companies_update_policy ON companies FOR UPDATE USING (
  app_is_admin() OR app_is_company_member(id)
);

-- ----------------------------------------------------------------------------
-- VERIFICATION DOCUMENTS (Strictly private: company members & admin only)
-- ----------------------------------------------------------------------------
ALTER TABLE verification_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_documents FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS verif_docs_select_policy ON verification_documents;
CREATE POLICY verif_docs_select_policy ON verification_documents FOR SELECT USING (
  app_is_admin() OR app_is_company_member(company_id)
);

DROP POLICY IF EXISTS verif_docs_insert_policy ON verification_documents;
CREATE POLICY verif_docs_insert_policy ON verification_documents FOR INSERT WITH CHECK (
  app_is_admin() OR app_is_company_member(company_id)
);

DROP POLICY IF EXISTS verif_docs_update_policy ON verification_documents;
CREATE POLICY verif_docs_update_policy ON verification_documents FOR UPDATE USING (
  app_is_admin()
);

-- ----------------------------------------------------------------------------
-- PRODUCTS (Public sees published products of verified public suppliers)
-- ----------------------------------------------------------------------------
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE products FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS products_select_policy ON products;
CREATE POLICY products_select_policy ON products FOR SELECT USING (
  app_is_admin()
  OR app_is_company_member(company_id)
  OR (
    status = 'published'
    AND app_is_public_verified_company(company_id)
  )
);

DROP POLICY IF EXISTS products_insert_policy ON products;
CREATE POLICY products_insert_policy ON products FOR INSERT WITH CHECK (
  app_is_admin() OR app_is_company_member(company_id)
);

DROP POLICY IF EXISTS products_update_policy ON products;
CREATE POLICY products_update_policy ON products FOR UPDATE USING (
  app_is_admin() OR app_is_company_member(company_id)
);

DROP POLICY IF EXISTS products_delete_policy ON products;
CREATE POLICY products_delete_policy ON products FOR DELETE USING (
  app_is_admin() OR app_is_company_member(company_id)
);

-- ----------------------------------------------------------------------------
-- RFQs (Buyer sees own RFQs; Suppliers see open/published RFQs; Public cannot see private RFQs)
-- ----------------------------------------------------------------------------
ALTER TABLE rfqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE rfqs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rfqs_select_policy ON rfqs;
CREATE POLICY rfqs_select_policy ON rfqs FOR SELECT USING (
  app_is_admin()
  OR app_is_company_member(buyer_company_id)
  OR (
    app_current_role() = 'supplier'
    AND status IN ('published', 'open', 'quotation_received', 'negotiating')
  )
  OR (
    app_current_role() = 'supplier'
    AND app_supplier_has_quoted_rfq(id)
  )
);

DROP POLICY IF EXISTS rfqs_insert_policy ON rfqs;
CREATE POLICY rfqs_insert_policy ON rfqs FOR INSERT WITH CHECK (
  app_is_admin() OR (app_current_role() = 'buyer' AND app_is_company_member(buyer_company_id))
);

DROP POLICY IF EXISTS rfqs_update_policy ON rfqs;
CREATE POLICY rfqs_update_policy ON rfqs FOR UPDATE USING (
  app_is_admin()
  OR app_is_company_member(buyer_company_id)
  OR (app_current_role() = 'supplier' AND status IN ('published', 'open', 'quotation_received'))
);

-- ----------------------------------------------------------------------------
-- QUOTATIONS (Only submitting supplier, RFQ owning buyer, and admin)
-- ----------------------------------------------------------------------------
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotations FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS quotations_select_policy ON quotations;
CREATE POLICY quotations_select_policy ON quotations FOR SELECT USING (
  app_is_admin()
  OR app_is_company_member(supplier_company_id)
  OR app_is_rfq_buyer(rfq_id)
);

DROP POLICY IF EXISTS quotations_insert_policy ON quotations;
CREATE POLICY quotations_insert_policy ON quotations FOR INSERT WITH CHECK (
  app_is_admin() OR (app_current_role() = 'supplier' AND app_is_company_member(supplier_company_id))
);

DROP POLICY IF EXISTS quotations_update_policy ON quotations;
CREATE POLICY quotations_update_policy ON quotations FOR UPDATE USING (
  app_is_admin()
  OR app_is_company_member(supplier_company_id)
  OR app_is_rfq_buyer(rfq_id)
);

-- ----------------------------------------------------------------------------
-- CONVERSATIONS & MESSAGES (Strictly participants & admin only)
-- ----------------------------------------------------------------------------
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS conversations_select_policy ON conversations;
CREATE POLICY conversations_select_policy ON conversations FOR SELECT USING (
  app_is_admin()
  OR app_is_company_member(buyer_company_id)
  OR app_is_company_member(supplier_company_id)
);

DROP POLICY IF EXISTS conversations_insert_policy ON conversations;
CREATE POLICY conversations_insert_policy ON conversations FOR INSERT WITH CHECK (
  app_is_admin()
  OR app_is_company_member(buyer_company_id)
  OR app_is_company_member(supplier_company_id)
);

DROP POLICY IF EXISTS conversations_update_policy ON conversations;
CREATE POLICY conversations_update_policy ON conversations FOR UPDATE USING (
  app_is_admin()
  OR app_is_company_member(buyer_company_id)
  OR app_is_company_member(supplier_company_id)
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS messages_select_policy ON messages;
CREATE POLICY messages_select_policy ON messages FOR SELECT USING (
  app_is_admin()
  OR EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = messages.conversation_id
      AND (app_is_company_member(c.buyer_company_id) OR app_is_company_member(c.supplier_company_id))
  )
);

DROP POLICY IF EXISTS messages_insert_policy ON messages;
CREATE POLICY messages_insert_policy ON messages FOR INSERT WITH CHECK (
  app_is_admin()
  OR (
    sender_user_id = app_current_user_id()
    AND EXISTS (
      SELECT 1 FROM conversations c
      WHERE c.id = messages.conversation_id
        AND (app_is_company_member(c.buyer_company_id) OR app_is_company_member(c.supplier_company_id))
    )
  )
);

-- ----------------------------------------------------------------------------
-- ENQUIRIES (Only participating buyer, supplier, and admin)
-- ----------------------------------------------------------------------------
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS enquiries_select_policy ON enquiries;
CREATE POLICY enquiries_select_policy ON enquiries FOR SELECT USING (
  app_is_admin()
  OR app_is_company_member(buyer_company_id)
  OR app_is_company_member(supplier_company_id)
);

DROP POLICY IF EXISTS enquiries_insert_policy ON enquiries;
CREATE POLICY enquiries_insert_policy ON enquiries FOR INSERT WITH CHECK (
  app_is_admin() OR app_is_company_member(buyer_company_id)
);

DROP POLICY IF EXISTS enquiries_update_policy ON enquiries;
CREATE POLICY enquiries_update_policy ON enquiries FOR UPDATE USING (
  app_is_admin()
  OR app_is_company_member(buyer_company_id)
  OR app_is_company_member(supplier_company_id)
);

-- ----------------------------------------------------------------------------
-- NOTIFICATIONS (Strictly owning user or admin)
-- ----------------------------------------------------------------------------
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS notifications_select_policy ON notifications;
CREATE POLICY notifications_select_policy ON notifications FOR SELECT USING (
  app_is_admin() OR user_id = app_current_user_id()
);

DROP POLICY IF EXISTS notifications_insert_policy ON notifications;
CREATE POLICY notifications_insert_policy ON notifications FOR INSERT WITH CHECK (
  app_current_user_id() IS NOT NULL
);

DROP POLICY IF EXISTS notifications_update_policy ON notifications;
CREATE POLICY notifications_update_policy ON notifications FOR UPDATE USING (
  app_is_admin() OR user_id = app_current_user_id()
);

-- ----------------------------------------------------------------------------
-- AUDIT LOGS (Admin read; any authenticated user can insert audit events)
-- ----------------------------------------------------------------------------
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS audit_logs_select_policy ON audit_logs;
CREATE POLICY audit_logs_select_policy ON audit_logs FOR SELECT USING (
  app_is_admin()
);

DROP POLICY IF EXISTS audit_logs_insert_policy ON audit_logs;
CREATE POLICY audit_logs_insert_policy ON audit_logs FOR INSERT WITH CHECK (
  true
);
