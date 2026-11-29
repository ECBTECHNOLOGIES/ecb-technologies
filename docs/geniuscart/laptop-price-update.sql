-- Laptop prices +5,000 (database admin_ecbtechkenya, phpMyAdmin → SQL tab).
-- Run the four steps one at a time, in order, and check each result first.

-- STEP 1: CHECK (changes nothing).
-- a) The default currency must be KSh with value 1. If "value" is not 1,
--    STOP: prices are stored in another currency and step 3 would be wrong.
SELECT id, name, sign, value, is_default FROM currencies WHERE is_default = 1;

-- b) How many products will change (expect roughly 350–650, laptops only),
--    and the reference laptop's current price (expect 167500).
SELECT COUNT(*) AS laptops_to_update
FROM products p JOIN categories c ON c.id = p.category_id
WHERE c.slug = 'laptops';

SELECT name, price, previous_price FROM products
WHERE slug = 'hp-elitebook-640-g11-ultra-7-165u-vpro-16gb-512gb-ssd-14-touchscreen-windows-11-x2n800qsz';

-- STEP 2: BACKUP (copies id and prices of every laptop to a new table).
CREATE TABLE products_price_backup_20261129 AS
SELECT p.id, p.price, p.previous_price
FROM products p JOIN categories c ON c.id = p.category_id
WHERE c.slug = 'laptops';

-- STEP 3: UPDATE (adds 5,000 to the price, and to the old "was" price where one is set).
UPDATE products p JOIN categories c ON c.id = p.category_id
SET p.price = p.price + 5000,
    p.previous_price = IF(p.previous_price > 0, p.previous_price + 5000, p.previous_price)
WHERE c.slug = 'laptops';

-- STEP 4: VERIFY (expect 172500 for the reference laptop).
SELECT name, price, previous_price FROM products
WHERE slug = 'hp-elitebook-640-g11-ultra-7-165u-vpro-16gb-512gb-ssd-14-touchscreen-windows-11-x2n800qsz';

-- UNDO (only if something went wrong): restores the prices from step 2.
-- UPDATE products p JOIN products_price_backup_20261129 b ON b.id = p.id
-- SET p.price = b.price, p.previous_price = b.previous_price;
