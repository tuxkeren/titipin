import { randomInt } from "node:crypto";
import { pool, query } from "./db";
import { getTripById, type Trip } from "./data";
import { computeSellingPrice } from "./currency";
import type { ItemStatus } from "./constants";

function slugify(value: string) {
  const base = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
  return base || "produk";
}

async function uniqueProductId(name: string) {
  const base = slugify(name);
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const suffix = randomInt(1000, 9999);
    const candidate = `${base}-${suffix}`;
    const exists = await query<{ id: string }>("SELECT id FROM products WHERE id = $1", [candidate]);
    if (exists.length === 0) return candidate;
  }
  return `${base}-${Date.now()}`;
}

export type CreateTripInput = {
  country: string;
  city: string;
  shoppingStart: string;
  shoppingEnd: string;
  orderDeadline: string;
  currency: string;
  exchangeRate: number;
  markupPercent: number;
  note?: string;
  isOpen: boolean;
};

export async function createTripRecord(input: CreateTripInput): Promise<number> {
  const country = input.country.trim();
  const city = input.city.trim();
  const currency = input.currency.trim().toUpperCase();

  if (country.length < 2) throw new Error("Negara tujuan minimal 2 karakter.");
  if (!/^[A-Z]{3}$/.test(currency)) throw new Error("Kode mata uang harus 3 huruf, contoh JPY.");
  if (!(input.exchangeRate > 0)) throw new Error("Kurs harus lebih besar dari 0.");
  if (input.markupPercent < 0 || input.markupPercent > 200) {
    throw new Error("Markup harus di antara 0 dan 200 persen.");
  }
  if (!input.shoppingStart || !input.shoppingEnd || !input.orderDeadline) {
    throw new Error("Tanggal belanja dan deadline wajib diisi.");
  }
  if (input.shoppingEnd < input.shoppingStart) {
    throw new Error("Tanggal selesai tidak boleh sebelum tanggal mulai.");
  }
  if (new Date(input.orderDeadline).getTime() > new Date(`${input.shoppingStart}T00:00:00+07:00`).getTime()) {
    throw new Error("Deadline pesanan sebaiknya sebelum tanggal belanja dimulai.");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    if (input.isOpen) {
      await client.query("UPDATE trips SET is_open = FALSE WHERE is_open = TRUE");
    }
    const result = await client.query<{ id: number }>(
      `INSERT INTO trips
         (country, city, shopping_start, shopping_end, order_deadline, currency,
          exchange_rate, markup_percent, note, is_open, is_sample)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, FALSE)
       RETURNING id`,
      [
        country,
        city,
        input.shoppingStart,
        input.shoppingEnd,
        new Date(input.orderDeadline).toISOString(),
        currency,
        input.exchangeRate,
        Math.round(input.markupPercent),
        input.note?.trim() || null,
        input.isOpen,
      ],
    );
    await client.query("COMMIT");
    return result.rows[0].id;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function activateTripRecord(tripId: number) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("UPDATE trips SET is_open = FALSE WHERE id <> $1", [tripId]);
    await client.query("UPDATE trips SET is_open = TRUE WHERE id = $1", [tripId]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export type AddProductInput = {
  tripId: number;
  name: string;
  store: string;
  category: string;
  priceForeign: number;
  overrideIdr?: number | null;
  image: string;
  description?: string;
};

export async function addProductRecord(input: AddProductInput): Promise<string> {
  const trip = await getTripById(input.tripId);
  if (!trip) throw new Error("Trip tidak ditemukan.");

  const name = input.name.trim();
  const store = input.store.trim();
  if (name.length < 2) throw new Error("Nama barang minimal 2 karakter.");
  if (store.length < 2) throw new Error("Nama toko minimal 2 karakter.");
  if (!(input.priceForeign > 0)) throw new Error("Harga barang harus lebih besar dari 0.");

  const override =
    input.overrideIdr && input.overrideIdr > 0 ? Math.round(input.overrideIdr) : null;
  const priceIdr =
    override ?? computeSellingPrice(input.priceForeign, trip.exchangeRate, trip.markupPercent);

  const id = await uniqueProductId(name);
  const order = await query<{ next: number }>(
    "SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM products WHERE trip_id = $1",
    [trip.id],
  );

  await query(
    `INSERT INTO products
       (id, trip_id, name, store, category, price_jpy, price_foreign, price_idr,
        price_override_idr, image, description, sort_order, is_active, is_sample)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, TRUE, FALSE)`,
    [
      id,
      trip.id,
      name,
      store,
      input.category.trim() || "Lainnya",
      trip.currency === "JPY" ? Math.round(input.priceForeign) : null,
      input.priceForeign,
      priceIdr,
      override,
      input.image,
      input.description?.trim() || null,
      order[0]?.next ?? 0,
    ],
  );
  return id;
}

export async function setProductOverrideRecord(productId: string, overrideIdr: number | null) {
  const rows = await query<{
    id: string;
    tripId: number;
    priceForeign: number;
    rate: number;
    markup: number;
  }>(
    `SELECT p.id, p.trip_id AS "tripId", p.price_foreign AS "priceForeign",
            t.exchange_rate AS rate, t.markup_percent AS markup
     FROM products p JOIN trips t ON t.id = p.trip_id
     WHERE p.id = $1`,
    [productId],
  );
  const product = rows[0];
  if (!product) throw new Error("Barang tidak ditemukan.");

  const override = overrideIdr && overrideIdr > 0 ? Math.round(overrideIdr) : null;
  const priceIdr =
    override ?? computeSellingPrice(product.priceForeign, product.rate, product.markup);

  await query(
    "UPDATE products SET price_override_idr = $2, price_idr = $3 WHERE id = $1",
    [product.id, override, priceIdr],
  );
}

export async function setItemStatusRecord(itemId: number, status: ItemStatus) {
  await query(
    "UPDATE order_items SET status = $2, updated_at = NOW() WHERE id = $1",
    [itemId, status],
  );
}

export async function setCustomItemPriceRecord(itemId: number, priceIdr: number) {
  if (!(priceIdr >= 0)) throw new Error("Harga tidak valid.");
  await query(
    `UPDATE order_items
     SET unit_price_idr = $2, price_set = TRUE, updated_at = NOW()
     WHERE id = $1 AND is_custom = TRUE`,
    [itemId, Math.round(priceIdr)],
  );
}

export function tripSellingPrice(trip: Trip, priceForeign: number, override?: number | null) {
  if (override && override > 0) return override;
  return computeSellingPrice(priceForeign, trip.exchangeRate, trip.markupPercent);
}
