-- CampusStore Data API security (Assignment 8)
-- Goal: anyone with the publishable key can READ the catalogue, nobody can write.
-- Safe to re-run.

-- 1. Table exposure is handled in Dashboard -> Data API (public schema, category + products).

-- 2. Operation privileges (GRANT). Start from nothing, then allow SELECT only.
REVOKE ALL ON TABLE public.category, public.products FROM anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.category, public.products TO anon, authenticated;

-- Clients never need to generate IDs
REVOKE ALL ON SEQUENCE public.category_id_seq, public.products_id_seq FROM anon, authenticated;

-- 3. Row policies (RLS). RLS stays on; these policies decide WHICH rows are visible.
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Drop-then-create so re-running never leaves duplicate policies
DROP POLICY IF EXISTS "Anyone can read categories" ON public.category;
CREATE POLICY "Anyone can read categories"
  ON public.category
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Anyone can read available products" ON public.products;
CREATE POLICY "Anyone can read available products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (is_available = true);

-- No INSERT / UPDATE / DELETE policies are created on purpose.

-- 4. Verify what is actually in place
SELECT table_name, grantee, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS privileges
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN ('category', 'products')
  AND grantee IN ('anon', 'authenticated')
GROUP BY table_name, grantee
ORDER BY table_name, grantee;

SELECT relname AS table_name, relrowsecurity AS rls_enabled
FROM pg_class
WHERE relnamespace = 'public'::regnamespace
  AND relname IN ('category', 'products');

SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
