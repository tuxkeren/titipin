import { pool, query } from "./db";
import { computeSellingPrice } from "./currency";
import type { ItemStatus, PaymentMethod } from "./constants";
import sample from "@/data/sample.json";

type SampleItem = {
  productId?: string;
  custom?: boolean;
  name?: string;
  priceIdr?: number;
  qty: number;
  status: ItemStatus;
};

type SampleOrder = {
  code: string;
  customer: number;
  daysAgo: number;
  method: PaymentMethod;
  payments: ("DP" | "LUNAS")[];
  items: SampleItem[];
};

const SAMPLE = sample as unknown as {
  trip: {
    country: string;
    city: string;
    currency: string;
    exchangeRate: number;
    markupPercent: number;
    note: string;
    startDay: number;
    endDay: number;
    deadlineDaysBeforeStart: number;
  };
  products: {
    id: string;
    name: string;
    store: string;
    category: string;
    priceForeign: number;
    image: string;
    description: string;
  }[];
  customers: { name: string; whatsapp: string; address: string }[];
  orders: SampleOrder[];
};

function nextMonthDates() {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const start = new Date(Date.UTC(year, month + 1, SAMPLE.trip.startDay));
  const end = new Date(Date.UTC(year, month + 1, SAMPLE.trip.endDay));
  const deadline = new Date(start);
  deadline.setUTCDate(deadline.getUTCDate() - SAMPLE.trip.deadlineDaysBeforeStart);
  deadline.setUTCHours(16, 59, 0, 0);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
    deadline: deadline.toISOString(),
  };
}

export type ResetSampleResult = { tripId: number; orders: number; customers: number };

export async function resetSampleData(): Promise<ResetSampleResult> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Hanya data contoh yang dihapus. Pesanan asli / non-sample tetap aman.
    await client.query("DELETE FROM orders WHERE is_sample = TRUE");

    const dates = nextMonthDates();
    const existing = await client.query<{ id: number }>(
      `SELECT id FROM trips WHERE is_sample = TRUE ORDER BY id ASC LIMIT 1`,
    );
    let tripId = existing.rows[0]?.id;

    if (!tripId) {
      const fallback = await client.query<{ id: number }>(
        `SELECT id FROM trips ORDER BY is_open DESC, id ASC LIMIT 1`,
      );
      tripId = fallback.rows[0]?.id;
    }

    if (tripId) {
      await client.query(
        `UPDATE trips SET
           country = $2, city = $3, shopping_start = $4, shopping_end = $5,
           order_deadline = $6, currency = $7, exchange_rate = $8,
           markup_percent = $9, note = $10, is_open = TRUE, is_sample = TRUE
         WHERE id = $1`,
        [
          tripId,
          SAMPLE.trip.country,
          SAMPLE.trip.city,
          dates.start,
          dates.end,
          dates.deadline,
          SAMPLE.trip.currency,
          SAMPLE.trip.exchangeRate,
          SAMPLE.trip.markupPercent,
          SAMPLE.trip.note,
        ],
      );
    } else {
      const inserted = await client.query<{ id: number }>(
        `INSERT INTO trips
           (country, city, shopping_start, shopping_end, order_deadline, currency,
            exchange_rate, markup_percent, note, is_open, is_sample)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, TRUE, TRUE)
         RETURNING id`,
        [
          SAMPLE.trip.country,
          SAMPLE.trip.city,
          dates.start,
          dates.end,
          dates.deadline,
          SAMPLE.trip.currency,
          SAMPLE.trip.exchangeRate,
          SAMPLE.trip.markupPercent,
          SAMPLE.trip.note,
        ],
      );
      tripId = inserted.rows[0].id;
    }

    await client.query("UPDATE trips SET is_open = FALSE WHERE id <> $1", [tripId]);
    await client.query("UPDATE trips SET is_open = TRUE WHERE id = $1", [tripId]);

    const productMap = new Map<
      string,
      { name: string; store: string; image: string; priceIdr: number; priceForeign: number }
    >();

    for (const [index, product] of SAMPLE.products.entries()) {
      const priceIdr = computeSellingPrice(
        product.priceForeign,
        SAMPLE.trip.exchangeRate,
        SAMPLE.trip.markupPercent,
      );
      await client.query(
        `INSERT INTO products
           (id, trip_id, name, store, category, price_jpy, price_foreign, price_idr,
            price_override_idr, image, description, sort_order, is_active, is_sample)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NULL, $9, $10, $11, TRUE, TRUE)
         ON CONFLICT (id) DO UPDATE SET
           trip_id = EXCLUDED.trip_id, name = EXCLUDED.name, store = EXCLUDED.store,
           category = EXCLUDED.category, price_jpy = EXCLUDED.price_jpy,
           price_foreign = EXCLUDED.price_foreign, price_idr = EXCLUDED.price_idr,
           price_override_idr = NULL, image = EXCLUDED.image,
           description = EXCLUDED.description, sort_order = EXCLUDED.sort_order,
           is_active = TRUE, is_sample = TRUE`,
        [
          product.id,
          tripId,
          product.name,
          product.store,
          product.category,
          SAMPLE.trip.currency === "JPY" ? Math.round(product.priceForeign) : null,
          product.priceForeign,
          priceIdr,
          product.image,
          product.description,
          index,
        ],
      );
      productMap.set(product.id, {
        name: product.name,
        store: product.store,
        image: product.image,
        priceIdr,
        priceForeign: product.priceForeign,
      });
    }

    let insertedOrders = 0;
    for (const order of SAMPLE.orders) {
      const customer = SAMPLE.customers[order.customer];
      if (!customer) continue;

      const createdAt = new Date(Date.now() - order.daysAgo * 86_400_000);
      const orderRow = await client.query<{ id: number }>(
        `INSERT INTO orders
           (code, trip_id, customer_name, whatsapp, address, created_at, is_sample)
         VALUES ($1, $2, $3, $4, $5, $6, TRUE)
         RETURNING id`,
        [
          order.code,
          tripId,
          customer.name,
          customer.whatsapp,
          customer.address,
          createdAt,
        ],
      );
      const orderId = orderRow.rows[0].id;

      let total = 0;
      let sort = 0;
      for (const item of order.items) {
        if (item.custom) {
          const price = item.priceIdr ?? 0;
          const priceSet = item.priceIdr != null;
          const name = item.name ?? "Request khusus";
          total += price * item.qty;
          await client.query(
            `INSERT INTO order_items
               (order_id, product_id, name, store, image, is_custom, custom_note,
                price_foreign, unit_price_idr, price_set, qty, status, sort_order)
             VALUES ($1, NULL, $2, 'Request khusus', NULL, TRUE, $2, NULL, $3, $4, $5, $6, $7)`,
            [orderId, name, price, priceSet, item.qty, item.status, sort++],
          );
          continue;
        }

        const product = productMap.get(item.productId ?? "");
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
            SAMPLE.trip.currency === "JPY" ? Math.round(product.priceForeign) : null,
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

    await client.query("COMMIT");
    return {
      tripId,
      orders: insertedOrders,
      customers: SAMPLE.customers.length,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function countSampleOrders(): Promise<number> {
  const rows = await query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM orders WHERE is_sample = TRUE",
  );
  return rows[0]?.count ?? 0;
}
