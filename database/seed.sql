-- CampusStore seed data (Assignment 7)
-- Batch insert of the campus catalogue. Safe to re-run: existing rows are skipped.
--
-- Sports Corner is NOT in this file. It is added by hand through
-- Table Editor -> category -> Insert row (see README), so the manual insert
-- and the batch insert never create the same row. It stays empty on purpose
-- so the app can show the "valid category, zero products" state.
--
-- Images are temporary placehold.co PNG placeholders until real product photos are taken.

INSERT INTO public.category (name, image)
VALUES
  ('Stationery',       'https://placehold.co/300x300/E0E7FF/3730A3/png?text=Stationery'),
  ('Midnight Snacks',  'https://placehold.co/300x300/FEF3C7/92400E/png?text=Snacks'),
  ('Study Gear',       'https://placehold.co/300x300/DCFCE7/166534/png?text=Study+Gear'),
  ('Bottles & Flasks', 'https://placehold.co/300x300/CFFAFE/155E75/png?text=Bottles'),
  ('Room Essentials',  'https://placehold.co/300x300/FCE7F3/9D174D/png?text=Hostel+Room')
ON CONFLICT (name) DO NOTHING;

-- Category IDs are resolved from names with a JOIN, never assumed to be 1, 2, 3...
INSERT INTO public.products (name, category_id, quantity, price, image, stock)
SELECT v.name, c.id, v.quantity, v.price, v.image, v.stock
FROM (VALUES
  -- Stationery (4)
  ('Stationery', 'Spiral Lecture Notebook (Ruled, A5)', '200 pages', 85,  'https://placehold.co/300x300/E0E7FF/3730A3/png?text=Notebook',      40),
  ('Stationery', 'Gel Pen Set for Exam Season',         'Pack of 5', 120, 'https://placehold.co/300x300/E0E7FF/3730A3/png?text=Gel+Pens',      60),
  ('Stationery', 'Pastel Highlighters',                 'Pack of 6', 150, 'https://placehold.co/300x300/E0E7FF/3730A3/png?text=Highlighters',  25),
  ('Stationery', 'Sticky Notes Cube',                   '400 sheets', 65, 'https://placehold.co/300x300/E0E7FF/3730A3/png?text=Sticky+Notes', 30),

  -- Midnight Snacks (5, odd on purpose to test the last-row layout)
  ('Midnight Snacks', 'Instant Masala Noodles',    '70 g',     14, 'https://placehold.co/300x300/FEF3C7/92400E/png?text=Noodles',     120),
  ('Midnight Snacks', 'Roasted Peanut Chikki Bar', '40 g',     25, 'https://placehold.co/300x300/FEF3C7/92400E/png?text=Chikki',       80),
  ('Midnight Snacks', 'Cold Coffee Can',           '180 ml',   60, 'https://placehold.co/300x300/FEF3C7/92400E/png?text=Cold+Coffee',  48),
  ('Midnight Snacks', 'Masala Makhana',            '60 g',     99, 'https://placehold.co/300x300/FEF3C7/92400E/png?text=Makhana',      35),
  ('Midnight Snacks', 'Dark Chocolate Bar',        '55 g',     75, 'https://placehold.co/300x300/FEF3C7/92400E/png?text=Chocolate',    50),

  -- Study Gear (3)
  ('Study Gear', 'Scientific Calculator',    '1 unit', 950, 'https://placehold.co/300x300/DCFCE7/166534/png?text=Calculator',  12),
  ('Study Gear', 'Clip-on LED Study Lamp',   '1 unit', 399, 'https://placehold.co/300x300/DCFCE7/166534/png?text=Study+Lamp',  15),
  ('Study Gear', 'Laptop Sleeve (14 inch)',  '1 unit', 449, 'https://placehold.co/300x300/DCFCE7/166534/png?text=Laptop+Sleeve', 10),

  -- Bottles & Flasks (3)
  ('Bottles & Flasks', 'Steel Insulated Water Bottle', '750 ml', 549, 'https://placehold.co/300x300/CFFAFE/155E75/png?text=Steel+Bottle', 20),
  ('Bottles & Flasks', 'Leak-proof Chai Flask',        '350 ml', 299, 'https://placehold.co/300x300/CFFAFE/155E75/png?text=Chai+Flask',   18),
  ('Bottles & Flasks', 'Collapsible Silicone Bottle',  '500 ml', 249, 'https://placehold.co/300x300/CFFAFE/155E75/png?text=Silicone+Bottle', 14),

  -- Room Essentials (3)
  ('Room Essentials', 'Fairy Lights for Hostel Room', '5 m',    199, 'https://placehold.co/300x300/FCE7F3/9D174D/png?text=Fairy+Lights', 22),
  ('Room Essentials', 'Foldable Laundry Basket',      '1 unit', 249, 'https://placehold.co/300x300/FCE7F3/9D174D/png?text=Laundry',      16),
  ('Room Essentials', 'Mini Desk Organiser',          '1 unit', 179, 'https://placehold.co/300x300/FCE7F3/9D174D/png?text=Organiser',    19)
) AS v(category_name, name, quantity, price, image, stock)
JOIN public.category AS c ON c.name = v.category_name
WHERE NOT EXISTS (
  SELECT 1 FROM public.products AS p
  WHERE p.name = v.name AND p.category_id = c.id
);

-- Check the result: 5 categories from this file (6 after the manual Sports Corner row) and 18 products
SELECT COUNT(*) AS categories FROM public.category;
SELECT COUNT(*) AS products FROM public.products;
