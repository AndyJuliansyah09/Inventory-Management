-- Seed data for development/testing
-- NOTE: Run this AFTER creating your first user in Supabase Auth
-- The first user will automatically get an 'owner' profile via the trigger

-- Categories
INSERT INTO categories (name, slug, description, color) VALUES
  ('Mouse', 'mouse', 'Computer mice and pointing devices', '#3b82f6'),
  ('Keyboard', 'keyboard', 'Mechanical and membrane keyboards', '#8b5cf6'),
  ('Headset', 'headset', 'Gaming and office headsets', '#ec4899'),
  ('Monitor', 'monitor', 'Computer monitors and displays', '#06b6d4'),
  ('Webcam', 'webcam', 'Web cameras for streaming and meetings', '#f97316'),
  ('Mouse Pad', 'mouse-pad', 'Mouse pads and desk mats', '#22c55e'),
  ('Cable', 'cable', 'Cables and adapters', '#eab308'),
  ('Speaker', 'speaker', 'Desktop speakers and sound systems', '#ef4444')
ON CONFLICT (slug) DO NOTHING;

-- Suppliers
INSERT INTO suppliers (name, contact_name, email, phone, address, city) VALUES
  ('TechVision Distributors', 'John Smith', 'john@techvision.com', '+1-555-0101', '123 Tech Blvd', 'San Francisco'),
  ('Global Peripherals Inc', 'Sarah Chen', 'sarah@globalperiph.com', '+1-555-0102', '456 Commerce St', 'Los Angeles'),
  ('Digital Wave Supply', 'Mike Johnson', 'mike@digitalwave.com', '+1-555-0103', '789 Digital Ave', 'New York'),
  ('ProGear Wholesale', 'Emily Davis', 'emily@progear.com', '+1-555-0104', '321 Gear Lane', 'Chicago'),
  ('Asian Tech Imports', 'Li Wei', 'li@asiantech.com', '+86-555-0105', '555 Import Rd', 'Shanghai')
ON CONFLICT DO NOTHING;

-- Products (references categories and suppliers by subquery)
INSERT INTO products (sku, name, description, category_id, supplier_id, unit, purchase_price, selling_price, current_stock, minimum_stock) VALUES
  ('MS-LOG-M310', 'Logitech M310 Wireless Mouse', 'Comfortable wireless mouse with smooth cursor control',
    (SELECT id FROM categories WHERE slug = 'mouse'), (SELECT id FROM suppliers WHERE name = 'TechVision Distributors'), 'pcs', 12.50, 24.99, 45, 10),
  ('MS-LOG-G502', 'Logitech G502 Hero Gaming Mouse', 'High performance gaming mouse with 25600 DPI sensor',
    (SELECT id FROM categories WHERE slug = 'mouse'), (SELECT id FROM suppliers WHERE name = 'TechVision Distributors'), 'pcs', 35.00, 79.99, 28, 5),
  ('MS-RAZ-DAV3', 'Razer DeathAdder V3', 'Ergonomic gaming mouse with optical switches',
    (SELECT id FROM categories WHERE slug = 'mouse'), (SELECT id FROM suppliers WHERE name = 'Global Peripherals Inc'), 'pcs', 29.00, 69.99, 3, 10),
  ('KB-LOG-K380', 'Logitech K380 Multi-Device Keyboard', 'Compact Bluetooth keyboard for multiple devices',
    (SELECT id FROM categories WHERE slug = 'keyboard'), (SELECT id FROM suppliers WHERE name = 'TechVision Distributors'), 'pcs', 22.00, 49.99, 35, 10),
  ('KB-COR-K70', 'Corsair K70 RGB Pro', 'Mechanical gaming keyboard with Cherry MX switches',
    (SELECT id FROM categories WHERE slug = 'keyboard'), (SELECT id FROM suppliers WHERE name = 'Global Peripherals Inc'), 'pcs', 65.00, 149.99, 15, 5),
  ('KB-RAZ-HUNT', 'Razer Huntsman V2', 'Optical gaming keyboard with customizable RGB',
    (SELECT id FROM categories WHERE slug = 'keyboard'), (SELECT id FROM suppliers WHERE name = 'Digital Wave Supply'), 'pcs', 55.00, 129.99, 0, 5),
  ('HS-HYP-CLOUD2', 'HyperX Cloud II Gaming Headset', '7.1 virtual surround sound gaming headset',
    (SELECT id FROM categories WHERE slug = 'headset'), (SELECT id FROM suppliers WHERE name = 'Global Peripherals Inc'), 'pcs', 40.00, 99.99, 22, 5),
  ('HS-STE-ARCTIS7', 'SteelSeries Arctis 7', 'Wireless gaming headset with lossless audio',
    (SELECT id FROM categories WHERE slug = 'headset'), (SELECT id FROM suppliers WHERE name = 'Digital Wave Supply'), 'pcs', 55.00, 149.99, 8, 10),
  ('HS-LOG-G733', 'Logitech G733 Lightspeed', 'Wireless RGB gaming headset with suspension band',
    (SELECT id FROM categories WHERE slug = 'headset'), (SELECT id FROM suppliers WHERE name = 'TechVision Distributors'), 'pcs', 60.00, 129.99, 2, 5),
  ('MN-DEL-U2723QE', 'Dell UltraSharp U2723QE', '27" 4K USB-C monitor with IPS Black technology',
    (SELECT id FROM categories WHERE slug = 'monitor'), (SELECT id FROM suppliers WHERE name = 'ProGear Wholesale'), 'pcs', 350.00, 619.99, 7, 3),
  ('MN-LG-27GP950', 'LG 27GP950-B', '27" 4K Nano IPS gaming monitor with 144Hz',
    (SELECT id FROM categories WHERE slug = 'monitor'), (SELECT id FROM suppliers WHERE name = 'ProGear Wholesale'), 'pcs', 400.00, 799.99, 4, 3),
  ('WC-LOG-BRIO4K', 'Logitech Brio 4K Webcam', '4K HDR webcam with auto light correction',
    (SELECT id FROM categories WHERE slug = 'webcam'), (SELECT id FROM suppliers WHERE name = 'TechVision Distributors'), 'pcs', 85.00, 199.99, 18, 5),
  ('MP-STE-QCKL', 'SteelSeries QcK Large Mouse Pad', 'Large cloth mouse pad for gaming',
    (SELECT id FROM categories WHERE slug = 'mouse-pad'), (SELECT id FROM suppliers WHERE name = 'Digital Wave Supply'), 'pcs', 8.00, 19.99, 50, 15),
  ('CB-ANK-USBC10', 'Anker USB-C to USB-C Cable 10ft', 'Braided USB-C cable with 100W charging',
    (SELECT id FROM categories WHERE slug = 'cable'), (SELECT id FROM suppliers WHERE name = 'Asian Tech Imports'), 'pcs', 5.00, 12.99, 100, 20),
  ('SP-LOG-Z407', 'Logitech Z407 Bluetooth Speaker', 'Compact Bluetooth speaker with subwoofer',
    (SELECT id FROM categories WHERE slug = 'speaker'), (SELECT id FROM suppliers WHERE name = 'TechVision Distributors'), 'pcs', 30.00, 79.99, 12, 5)
ON CONFLICT (sku) DO NOTHING;
