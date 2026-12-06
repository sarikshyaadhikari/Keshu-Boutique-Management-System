-- Evidence queries: run after schema.sql + seed_data.sql, screenshot the results
USE keshu_boutique;

-- 1. Stored and retrieved correctly: products with category, supplier and price
SELECT p.id, p.name, c.name AS category, s.name AS supplier, p.price
FROM product p JOIN category c ON c.id = p.category_id
LEFT JOIN supplier s ON s.id = p.supplier_id;

-- 2. Variant-level stock (Product -> Variant -> Inventory)
SELECT p.name AS product, sz.name AS size, co.name AS colour, v.sku, i.quantity, i.reorder_level
FROM product_variant v
JOIN product p   ON p.id = v.product_id
JOIN size sz     ON sz.id = v.size_id
JOIN colour co   ON co.id = v.colour_id
JOIN inventory i ON i.variant_id = v.id
ORDER BY p.name, sz.name;

-- 3. Low-stock variants (supports the low-stock alert requirement)
SELECT v.sku, i.quantity, i.reorder_level
FROM inventory i JOIN product_variant v ON v.id = i.variant_id
WHERE i.quantity <= i.reorder_level;

-- 4. Integrity checks (all should return 0 rows)
SELECT * FROM product_variant v LEFT JOIN inventory i ON i.variant_id = v.id WHERE i.id IS NULL;
SELECT product_id, size_id, colour_id, COUNT(*) FROM product_variant GROUP BY 1,2,3 HAVING COUNT(*) > 1;
