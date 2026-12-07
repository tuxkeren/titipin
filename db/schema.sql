-- Skema database Titipin (PostgreSQL)
-- Aman dijalankan berulang kali.

CREATE TABLE IF NOT EXISTS trips (
  id              SERIAL PRIMARY KEY,
  country         TEXT NOT NULL,
  city            TEXT NOT NULL DEFAULT '',
  shopping_start  DATE NOT NULL,
  shopping_end    DATE NOT NULL,
  order_deadline  TIMESTAMPTZ NOT NULL,
  currency        TEXT NOT NULL DEFAULT 'JPY',
  exchange_rate   NUMERIC(12,4) NOT NULL,
  markup_percent  INTEGER NOT NULL DEFAULT 20,
  note            TEXT,
  is_open         BOOLEAN NOT NULL DEFAULT TRUE,
  is_sample       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id                  TEXT PRIMARY KEY,
  trip_id             INTEGER REFERENCES trips(id),
  name                TEXT NOT NULL,
  store               TEXT NOT NULL,
  category            TEXT NOT NULL,
  price_jpy           INTEGER,
  price_foreign       NUMERIC(12,2),
  price_idr           INTEGER NOT NULL,
  price_override_idr  INTEGER,
  image               TEXT NOT NULL,
  description         TEXT,
  sort_order          INTEGER NOT NULL DEFAULT 0,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  is_sample           BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS orders (
  id             SERIAL PRIMARY KEY,
  code           TEXT NOT NULL UNIQUE,
  trip_id        INTEGER NOT NULL REFERENCES trips(id),
  customer_name  TEXT NOT NULL,
  whatsapp       TEXT NOT NULL,
  address        TEXT NOT NULL,
  note           TEXT,
  is_sample      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id              SERIAL PRIMARY KEY,
  order_id        INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id      TEXT REFERENCES products(id),
  name            TEXT NOT NULL,
  store           TEXT,
  image           TEXT,
  is_custom       BOOLEAN NOT NULL DEFAULT FALSE,
  custom_note     TEXT,
  price_jpy       INTEGER,
  price_foreign   NUMERIC(12,2),
  unit_price_idr  INTEGER NOT NULL DEFAULT 0,
  price_set       BOOLEAN NOT NULL DEFAULT TRUE,
  qty             INTEGER NOT NULL CHECK (qty > 0),
  status          TEXT NOT NULL DEFAULT 'DICARI'
                  CHECK (status IN ('DICARI', 'KETEMU', 'DIBELI', 'DIKIRIM')),
  sort_order      INTEGER NOT NULL DEFAULT 0,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id          SERIAL PRIMARY KEY,
  order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL CHECK (kind IN ('DP', 'LUNAS')),
  method      TEXT NOT NULL CHECK (method IN ('QRIS', 'BANK', 'EWALLET')),
  amount      INTEGER NOT NULL,
  status      TEXT NOT NULL DEFAULT 'PAID',
  reference   TEXT NOT NULL,
  paid_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (order_id, kind)
);

-- Migrasi idempoten untuk database yang sudah berjalan.
ALTER TABLE trips ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE trips ALTER COLUMN exchange_rate TYPE NUMERIC(12,4) USING exchange_rate::numeric;
ALTER TABLE products ADD COLUMN IF NOT EXISTS trip_id INTEGER REFERENCES trips(id);
ALTER TABLE products ALTER COLUMN price_jpy DROP NOT NULL;
ALTER TABLE products ADD COLUMN IF NOT EXISTS price_foreign NUMERIC(12,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS price_override_idr INTEGER;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS price_foreign NUMERIC(12,2);

UPDATE products SET price_foreign = price_jpy WHERE price_foreign IS NULL AND price_jpy IS NOT NULL;
UPDATE order_items SET price_foreign = price_jpy WHERE price_foreign IS NULL AND price_jpy IS NOT NULL;
UPDATE products
SET trip_id = (SELECT id FROM trips ORDER BY is_open DESC, id ASC LIMIT 1)
WHERE trip_id IS NULL;

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_code ON orders(code);
CREATE INDEX IF NOT EXISTS idx_orders_trip ON orders(trip_id);
CREATE INDEX IF NOT EXISTS idx_products_trip ON products(trip_id);
