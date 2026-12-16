-- Controlled constraint tests (Assignment 6)
-- Everything runs inside a transaction that is rolled back, so no data changes.
-- Each block raises NOTICE 'PASS ...' when the database rejects bad data as expected.

BEGIN;

-- A new category receives a generated ID
DO $$
DECLARE new_id bigint;
BEGIN
  INSERT INTO public.category (name, image)
  VALUES ('Constraint Test Category', 'https://placehold.co/300x300/png?text=Test')
  RETURNING id INTO new_id;
  IF new_id IS NULL THEN RAISE EXCEPTION 'FAIL generated id'; END IF;
  RAISE NOTICE 'PASS generated id %', new_id;
END $$;

-- Duplicate category name is rejected (UNIQUE)
DO $$ BEGIN
  INSERT INTO public.category (name, image) VALUES ('Constraint Test Category', 'x');
  RAISE EXCEPTION 'FAIL duplicate name accepted';
EXCEPTION WHEN unique_violation THEN RAISE NOTICE 'PASS duplicate category name rejected';
END $$;

-- Missing required field is rejected (NOT NULL)
DO $$ BEGIN
  INSERT INTO public.category (name, image) VALUES ('No Image Category', NULL);
  RAISE EXCEPTION 'FAIL null image accepted';
EXCEPTION WHEN not_null_violation THEN RAISE NOTICE 'PASS null category image rejected';
END $$;

-- Negative price is rejected (CHECK)
DO $$ BEGIN
  INSERT INTO public.products (name, category_id, quantity, price, image)
  SELECT 'Negative Price Pen', id, '1 unit', -5, 'x' FROM public.category WHERE name = 'Constraint Test Category';
  RAISE EXCEPTION 'FAIL negative price accepted';
EXCEPTION WHEN check_violation THEN RAISE NOTICE 'PASS negative price rejected';
END $$;

-- Negative stock is rejected (CHECK)
DO $$ BEGIN
  INSERT INTO public.products (name, category_id, quantity, price, image, stock)
  SELECT 'Negative Stock Pen', id, '1 unit', 5, 'x', -1 FROM public.category WHERE name = 'Constraint Test Category';
  RAISE EXCEPTION 'FAIL negative stock accepted';
EXCEPTION WHEN check_violation THEN RAISE NOTICE 'PASS negative stock rejected';
END $$;

-- Product pointing at a category that does not exist is rejected (FOREIGN KEY)
DO $$ BEGIN
  INSERT INTO public.products (name, category_id, quantity, price, image)
  VALUES ('Orphan Product', 999999, '1 unit', 10, 'x');
  RAISE EXCEPTION 'FAIL orphan product accepted';
EXCEPTION WHEN foreign_key_violation THEN RAISE NOTICE 'PASS invalid category_id rejected';
END $$;

-- Product without a category is rejected (NOT NULL on category_id)
DO $$ BEGIN
  INSERT INTO public.products (name, category_id, quantity, price, image)
  VALUES ('No Category Product', NULL, '1 unit', 10, 'x');
  RAISE EXCEPTION 'FAIL null category_id accepted';
EXCEPTION WHEN not_null_violation THEN RAISE NOTICE 'PASS null category_id rejected';
END $$;

-- A category that still has products cannot be deleted (ON DELETE RESTRICT)
DO $$ BEGIN
  INSERT INTO public.products (name, category_id, quantity, price, image)
  SELECT 'Restrict Test Pen', id, '1 unit', 10, 'x' FROM public.category WHERE name = 'Constraint Test Category';
  DELETE FROM public.category WHERE name = 'Constraint Test Category';
  RAISE EXCEPTION 'FAIL referenced category deleted';
EXCEPTION WHEN foreign_key_violation THEN RAISE NOTICE 'PASS referenced category delete blocked';
END $$;

-- Defaults are applied when columns are omitted
DO $$
DECLARE r record;
BEGIN
  INSERT INTO public.products (name, category_id, quantity, price, image)
  SELECT 'Default Test Pen', id, '1 unit', 10, 'x' FROM public.category WHERE name = 'Constraint Test Category'
  RETURNING stock, is_available, created_at INTO r;
  IF r.stock <> 0 OR r.is_available IS NOT TRUE OR r.created_at IS NULL THEN
    RAISE EXCEPTION 'FAIL defaults %', r;
  END IF;
  RAISE NOTICE 'PASS defaults stock=0, is_available=true, created_at set';
END $$;

ROLLBACK;
