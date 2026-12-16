-- CampusStore SQL exercises (Assignment 7)
-- Every query uses names, not hardcoded IDs, so it works on any project.

-- 1. All categories and all products
SELECT id, name, image FROM public.category ORDER BY id;
SELECT id, name, category_id, quantity, price FROM public.products ORDER BY id;

-- 2. Products in one selected category (Stationery)
SELECT id, name, quantity, price
FROM public.products
WHERE category_id = (SELECT id FROM public.category WHERE name = 'Stationery')
ORDER BY id;

-- 3. Case-insensitive partial name search ("BOTTLE" matches "Water Bottle")
SELECT id, name, price
FROM public.products
WHERE name ILIKE '%bottle%'
ORDER BY id;

-- 4a. Products under Rs 100
SELECT id, name, price
FROM public.products
WHERE price < 100
ORDER BY price ASC;

-- 4b. All products, cheapest first
SELECT id, name, price
FROM public.products
ORDER BY price ASC, id ASC;

-- 5. Products with their category names (JOIN)
SELECT p.id, p.name AS product, c.name AS category, p.price
FROM public.products AS p
JOIN public.category AS c ON c.id = p.category_id
ORDER BY c.name, p.name;

-- 6. Product count per category. LEFT JOIN keeps categories with zero products (Sports Corner).
SELECT c.id, c.name, COUNT(p.id) AS total_products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- 7. Targeted update of ONE product image, then verify only that row changed
UPDATE public.products
SET image = 'https://placehold.co/300x300/CFFAFE/155E75/png?text=Chai+Flask+v2'
WHERE name = 'Leak-proof Chai Flask'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Bottles & Flasks')
RETURNING id, name, image;

SELECT id, name, image
FROM public.products
WHERE name = 'Leak-proof Chai Flask';
