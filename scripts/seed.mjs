import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";

const { Client } = pg;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sample = JSON.parse(await readFile(path.join(root, "src/data/sample.json"), "utf8"));

function sellingPrice(foreign, rate, markup) {
  return Math.ceil((foreign * rate * (1 + markup / 100)) / 1000) * 1000;
}

function nextMonthDates() {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const start = new Date(Date.UTC(year, month + 1, sample.trip.startDay));
  const end = new Date(Date.UTC(year, month + 1, sample.trip.endDay));
  const deadline = new Date(start);
  deadline.setUTCDate(deadline.getUTCDate() - sample.trip.deadlineDaysBeforeStart);
  deadline.setUTCHours(16, 59, 0, 0);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
    deadline: deadline.toISOString(),
  };
}

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

try {
  const schema = await readFile(path.join(root, "db/schema.sql"), "utf8");
  await client.query(schema);
  console.log("✓ Skema database siap");

  let trip = (
    await client.query(
      "SELECT id, currency, exchange_rate AS rate, markup_percent AS markup FROM trips ORDER BY is_sample DESC, is_open DESC, id ASC LIMIT 1",
    )
  ).rows[0];

  if (!trip) {
    const dates = nextMonthDates();
    const inserted = await client.query(
      `INSERT INTO trips
         (country, city, shopping_start, shopping_end, order_deadline, currency,
          exchange_rate, markup_percent, note, is_open, is_sample)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE, TRUE)
       RETURNING id, currency, exchange_rate AS rate, markup_percent AS markup`,
      [
        sample.trip.country,
        sample.trip.city,
        dates.start,
        dates.end,
        dates.deadline,
        sample.trip.currency,
        sample.trip.exchangeRate,
        sample.trip.markupPercent,
        sample.trip.note,
      ],
    );
    trip = inserted.rows[0];
    console.log("✓ Trip contoh dibuat (#" + trip.id + ")");
  } else {
    await client.query("UPDATE trips SET is_sample = TRUE WHERE id = $1", [trip.id]);
    console.log("• Trip sudah ada, dipakai trip #" + trip.id);
  }

  const rate = Number(trip.rate);
  const markup = Number(trip.markup);

  for (const [index, product] of sample.products.entries()) {
    const priceIdr = sellingPrice(product.priceForeign, rate, markup);
    await client.query(
      `INSERT INTO products
         (id, trip_id, name, store, category, price_jpy, price_foreign, price_idr,
          price_override_idr, image, description, sort_order, is_active, is_sample)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NULL, $9, $10, $11, TRUE, TRUE)
       ON CONFLICT (id) DO UPDATE SET
         trip_id = EXCLUDED.trip_id, name = EXCLUDED.name, store = EXCLUDED.store,
         category = EXCLUDED.category, price_jpy = EXCLUDED.price_jpy,
         price_foreign = EXCLUDED.price_foreign, price_idr = EXCLUDED.price_idr,
         image = EXCLUDED.image, description = EXCLUDED.description,
         sort_order = EXCLUDED.sort_order, is_active = TRUE, is_sample = TRUE`,
      [
        product.id,
        trip.id,
        product.name,
        product.store,
        product.category,
        trip.currency === "JPY" ? Math.round(product.priceForeign) : null,
        product.priceForeign,
        priceIdr,
        product.image,
        product.description,
        index,
      ],
    );
  }
  console.log(`✓ ${sample.products.length} produk katalog siap`);

  const productRows = await client.query(
    "SELECT id, name, store, image, price_foreign AS \"priceForeign\", price_idr AS \"priceIdr\" FROM products WHERE trip_id = $1",
    [trip.id],
  );
  const productMap = new Map(productRows.rows.map((row) => [row.id, row]));

  let insertedOrders = 0;
  for (const order of sample.orders) {
    const exists = await client.query("SELECT id FROM orders WHERE code = $1", [order.code]);
    if (exists.rowCount > 0) continue;

    const customer = sample.customers[order.customer];
    if (!customer) continue;
    const createdAt = new Date(Date.now() - order.daysAgo * 86_400_000);

    const orderRow = await client.query(
      `INSERT INTO orders
         (code, trip_id, customer_name, whatsapp, address, created_at, is_sample)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE) RETURNING id`,
      [order.code, trip.id, customer.name, customer.whatsapp, customer.address, createdAt],
    );
    const orderId = orderRow.rows[0].id;

    let total = 0;
    let sort = 0;
    for (const item of order.items) {
      if (item.custom) {
        const price = item.priceIdr ?? 0;
        const priceSet = item.priceIdr != null;
        total += price * item.qty;
        await client.query(
          `INSERT INTO order_items
             (order_id, product_id, name, store, image, is_custom, custom_note,
              price_foreign, unit_price_idr, price_set, qty, status, sort_order)
           VALUES ($1, NULL, $2, 'Request khusus', NULL, TRUE, $2, NULL, $3, $4, $5, $6, $7)`,
          [orderId, item.name, price, priceSet, item.qty, item.status, sort++],
        );
        continue;
      }

      const product = productMap.get(item.productId);
      if (!product) continue;
      total += product.priceIdr * item.qty;
      await client.query(
        `INSERT INTO order_items
           (order_id, product_id, name, store, image, is_custom, price_jpy, price_foreign,
            unit_price_idr, price_set, qty, status, sort_order)
         VALUES ($1, $2, $3, $4, $5, FALSE, $6, $7, $8, TRUE, $9, $10, $11)`,
        [
          orderId,
          item.productId,
          product.name,
          product.store,
          product.image,
          trip.currency === "JPY" ? Math.round(product.priceForeign) : null,
          product.priceForeign,
          product.priceIdr,
          item.qty,
          item.status,
          sort++,
        ],
      );
    }

    if (total > 0) {
      const dp = Math.ceil(total / 2);
      for (const kind of order.payments) {
        const amount = kind === "DP" ? dp : total - dp;
        if (amount <= 0) continue;
        await client.query(
          `INSERT INTO payments (order_id, kind, method, amount, status, reference, paid_at)
           VALUES ($1, $2, $3, $4, 'PAID', $5, $6)
           ON CONFLICT (order_id, kind) DO NOTHING`,
          [
            orderId,
            kind,
            order.method,
            amount,
            `SIM-SAMPLE-${order.code}-${kind}`,
            new Date(createdAt.getTime() + (kind === "DP" ? 1 : 2) * 3_600_000),
          ],
        );
      }
    }
    insertedOrders += 1;
  }

  const summary = await client.query(
    `SELECT
       (SELECT COUNT(*) FROM products)::int AS products,
       (SELECT COUNT(*) FROM orders)::int AS orders,
       (SELECT COUNT(*) FROM orders WHERE is_sample = TRUE)::int AS sample_orders,
       (SELECT COUNT(*) FROM trips)::int AS trips`,
  );
  console.log(`✓ ${insertedOrders} pesanan contoh baru ditambahkan`);
  console.log("✓ Selesai:", summary.rows[0]);
} finally {
  await client.end();
}
