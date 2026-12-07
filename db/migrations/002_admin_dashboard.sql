-- Migrasi dashboard admin (idempoten, tanpa menghapus data).
-- Jalankan dengan: psql "$DATABASE_URL" -f db/migrations/002_admin_dashboard.sql

ALTER TABLE trips ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE trips ALTER COLUMN exchange_rate TYPE NUMERIC(12,4) USING exchange_rate::numeric;

ALTER TABLE products ADD COLUMN IF NOT EXISTS trip_id INTEGER REFERENCES trips(id);
ALTER TABLE products ALTER COLUMN price_jpy DROP NOT NULL;
ALTER TABLE products ADD COLUMN IF NOT EXISTS price_foreign NUMERIC(12,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS price_override_idr INTEGER;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE orders ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS price_foreign NUMERIC(12,2);

UPDATE products
SET price_foreign = price_jpy
WHERE price_foreign IS NULL AND price_jpy IS NOT NULL;

UPDATE order_items
SET price_foreign = price_jpy
WHERE price_foreign IS NULL AND price_jpy IS NOT NULL;

UPDATE products
SET trip_id = (SELECT id FROM trips ORDER BY is_open DESC, id ASC LIMIT 1)
WHERE trip_id IS NULL;

UPDATE trips
SET is_sample = TRUE
WHERE id = (SELECT id FROM trips ORDER BY is_open DESC, id ASC LIMIT 1);

UPDATE products
SET is_sample = TRUE
WHERE id IN (
  'sunscreen','facial-wash','sheet-mask','matcha-chocolate','potato-snack',
  'green-tea','basic-tshirt','light-jacket','tumbler','stationery'
);

CREATE INDEX IF NOT EXISTS idx_orders_trip ON orders(trip_id);
CREATE INDEX IF NOT EXISTS idx_products_trip ON products(trip_id);
