-- Sample data for testing / screenshots (not real client records)
USE keshu_boutique;

INSERT INTO category (name) VALUES ('Kurta Sets'), ('Dresses'), ('Tops');
INSERT INTO supplier (name, contact_person, phone, email, address) VALUES
 ('Sample Textiles Pty Ltd', 'Sample Contact', '0400 000 001', 'supplier1@example.com', 'Sample Street, Sydney NSW'),
 ('Sample Fabrics Co', 'Sample Contact', '0400 000 002', 'supplier2@example.com', 'Sample Road, Sydney NSW');
INSERT INTO size   (name) VALUES ('S'), ('M'), ('L');
INSERT INTO colour (name) VALUES ('Pink'), ('White'), ('Black');

INSERT INTO product (name, description, price, category_id, supplier_id) VALUES
 ('Embroidered Kurta Set', 'Cotton kurta set with embroidery', 89.00, 1, 1),
 ('Floral Summer Dress',   'Light floral midi dress',          65.00, 2, 2),
 ('Classic Cotton Top',    'Everyday cotton top',              35.00, 3, 1);

INSERT INTO product_variant (product_id, size_id, colour_id, sku) VALUES
 (1, 1, 1, 'KURTA-S-PINK'), (1, 2, 1, 'KURTA-M-PINK'), (1, 3, 2, 'KURTA-L-WHITE'),
 (2, 1, 1, 'DRESS-S-PINK'), (2, 2, 3, 'DRESS-M-BLACK'),
 (3, 2, 2, 'TOP-M-WHITE'),  (3, 3, 3, 'TOP-L-BLACK');

INSERT INTO inventory (variant_id, quantity, reorder_level) VALUES
 (1, 12, 5), (2, 4, 5), (3, 9, 5), (4, 3, 5), (5, 15, 5), (6, 20, 8), (7, 2, 8);
