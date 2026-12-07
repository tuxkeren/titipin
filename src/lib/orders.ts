import { randomInt, randomUUID } from "node:crypto";
import { pool, query } from "./db";
import { getProductsByIds, getTripById, type Product } from "./data";
import type { ItemStatus, PaymentMethod } from "./constants";

const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function generateOrderCode() {
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
  }
  return `TTP-${suffix}`;
}

export type CreateOrderInput = {
  tripId: number;
  customerName: string;
  whatsapp: string;
  address: string;
  note?: string;
  items: { productId: string; qty: number }[];
  customRequests: string[];
};

export type CreateOrderResult =
  | { ok: true; code: string }
  | { ok: false; error: string };

export async function createOrderRecord(input: CreateOrderInput): Promise<CreateOrderResult> {
  const name = input.customerName.trim();
  const whatsapp = input.whatsapp.trim();
  const address = input.address.trim();
  const digits = whatsapp.replace(/\D/g, "");

  if (name.length < 2) return { ok: false, error: "Nama kamu belum diisi dengan lengkap." };
  if (digits.length < 9 || digits.length > 15) {
    return { ok: false, error: "Nomor WhatsApp-nya belum valid. Contoh: 081234567890." };
  }
  if (address.length < 10) {
    return { ok: false, error: "Alamat pengiriman minimal 10 karakter ya, biar paketnya nggak nyasar." };
  }

  const trip = await getTripById(input.tripId);
  if (!trip || !trip.isOpen) {
    return { ok: false, error: "Trip ini sudah ditutup. Cek trip yang sedang buka di halaman utama." };
  }
  if (new Date(trip.orderDeadline).getTime() < Date.now()) {
    return { ok: false, error: "Deadline pesanan trip ini sudah lewat. Cek trip berikutnya ya." };
  }

  const cleanedItems = input.items
    .map((item) => ({ ...item, qty: Math.min(20, Math.floor(Number(item.qty))) }))
    .filter((item) => item.qty > 0);

  const customRequests = input.customRequests.map((r) => r.trim()).filter(Boolean);

  if (cleanedItems.length === 0 && customRequests.length === 0) {
    return { ok: false, error: "Pilih minimal satu barang dari katalog atau tulis request khusus." };
  }

  const products = await getProductsByIds(cleanedItems.map((item) => item.productId), trip.id);
  const productMap = new Map<string, Product>(products.map((p) => [p.id, p]));
  const validItems = cleanedItems.filter((item) => productMap.has(item.productId));

  if (validItems.length === 0 && customRequests.length === 0) {
    return { ok: false, error: "Barang yang dipilih sudah tidak tersedia. Coba pilih yang lain ya." };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    let code = generateOrderCode();
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const existing = await client.query("SELECT 1 FROM orders WHERE code = $1", [code]);
      if (existing.rowCount === 0) break;
      code = generateOrderCode();
    }

    const orderResult = await client.query<{ id: number; code: string }>(
      `INSERT INTO orders (code, trip_id, customer_name, whatsapp, address, note)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, code`,
      [code, trip.id, name, whatsapp, address, input.note?.trim() || null],
    );
    const order = orderResult.rows[0];

    let sort = 0;
    for (const item of validItems) {
      const product = productMap.get(item.productId)!;
      await client.query(
        `INSERT INTO order_items
           (order_id, product_id, name, store, image, is_custom, price_jpy, price_foreign,
            unit_price_idr, price_set, qty, status, sort_order)
         VALUES ($1, $2, $3, $4, $5, FALSE, $6, $7, $8, TRUE, $9, 'DICARI', $10)`,
        [
          order.id,
          product.id,
          product.name,
          product.store,
          product.image,
          trip.currency === "JPY" ? Math.round(product.priceForeign) : null,
          product.priceForeign,
          product.priceIdr,
          item.qty,
          sort++,
        ],
      );
    }

    for (const request of customRequests) {
      await client.query(
        `INSERT INTO order_items
           (order_id, product_id, name, store, image, is_custom, custom_note,
            unit_price_idr, price_set, qty, status, sort_order)
         VALUES ($1, NULL, $2, 'Request khusus', NULL, TRUE, $2, 0, FALSE, 1, 'DICARI', $3)`,
        [order.id, request.slice(0, 160), sort++],
      );
    }

    await client.query("COMMIT");
    return { ok: true, code: order.code };
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("createOrderRecord failed", error);
    return { ok: false, error: "Ada gangguan saat menyimpan pesanan. Coba lagi sebentar ya." };
  } finally {
    client.release();
  }
}

export type PayResult = { ok: true; amount: number } | { ok: false; error: string };

export async function payOrder(
  code: string,
  kind: "DP" | "LUNAS",
  method: PaymentMethod,
): Promise<PayResult> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const orderResult = await client.query<{ id: number }>(
      "SELECT id FROM orders WHERE UPPER(code) = UPPER($1) FOR UPDATE",
      [code],
    );
    const order = orderResult.rows[0];
    if (!order) {
      await client.query("ROLLBACK");
      return { ok: false, error: "Pesanan tidak ditemukan." };
    }

    const itemsResult = await client.query<{
      unit_price_idr: number;
      qty: number;
      status: ItemStatus;
      price_set: boolean;
    }>(
      `SELECT unit_price_idr, qty, status, price_set FROM order_items WHERE order_id = $1`,
      [order.id],
    );
    const items = itemsResult.rows;
    const total = items.reduce((sum, item) => sum + item.unit_price_idr * item.qty, 0);

    const paymentsResult = await client.query<{ kind: string; amount: number }>(
      "SELECT kind, amount FROM payments WHERE order_id = $1",
      [order.id],
    );
    const dp = paymentsResult.rows.find((p) => p.kind === "DP");
    const lunas = paymentsResult.rows.find((p) => p.kind === "LUNAS");

    if (lunas) {
      await client.query("ROLLBACK");
      return { ok: false, error: "Pesanan ini sudah lunas." };
    }

    let amount = 0;
    if (kind === "DP") {
      if (dp) {
        await client.query("ROLLBACK");
        return { ok: false, error: "DP untuk pesanan ini sudah dibayar." };
      }
      if (total <= 0) {
        await client.query("ROLLBACK");
        return { ok: false, error: "Total pesanan masih Rp 0. Tunggu harga dari admin ya." };
      }
      amount = Math.ceil(total / 2);
    } else {
      if (!dp) {
        await client.query("ROLLBACK");
        return { ok: false, error: "Bayar DP dulu ya sebelum melunasi." };
      }
      const allBought = items.every(
        (item) =>
          item.price_set && (item.status === "DIBELI" || item.status === "DIKIRIM"),
      );
      if (!allBought) {
        await client.query("ROLLBACK");
        return {
          ok: false,
          error: "Pelunasan bisa dilakukan setelah semua barang berstatus Dibeli atau Dikirim.",
        };
      }
      amount = Math.max(0, total - dp.amount);
      if (amount <= 0) {
        await client.query("ROLLBACK");
        return { ok: false, error: "Tidak ada sisa tagihan untuk pesanan ini." };
      }
    }

    await client.query(
      `INSERT INTO payments (order_id, kind, method, amount, status, reference)
       VALUES ($1, $2, $3, $4, 'PAID', $5)
       ON CONFLICT (order_id, kind) DO NOTHING`,
      [
        order.id,
        kind,
        method,
        amount,
        `SIM-${kind}-${randomUUID().slice(0, 8).toUpperCase()}`,
      ],
    );

    await client.query("COMMIT");
    return { ok: true, amount };
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("payOrder failed", error);
    return { ok: false, error: "Pembayaran simulasi gagal diproses. Coba lagi ya." };
  } finally {
    client.release();
  }
}

export async function countOrders(): Promise<number> {
  const rows = await query<{ count: number }>("SELECT COUNT(*)::int AS count FROM orders");
  return rows[0]?.count ?? 0;
}
