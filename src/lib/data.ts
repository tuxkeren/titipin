import { query } from "./db";
import type { ItemStatus, PaymentMethod } from "./constants";

export type Trip = {
  id: number;
  country: string;
  city: string;
  shoppingStart: string;
  shoppingEnd: string;
  orderDeadline: string;
  currency: string;
  exchangeRate: number;
  markupPercent: number;
  note: string | null;
  isOpen: boolean;
  isSample: boolean;
};

export type Product = {
  id: string;
  tripId: number | null;
  name: string;
  store: string;
  category: string;
  priceForeign: number;
  priceIdr: number;
  priceOverrideIdr: number | null;
  image: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  isSample: boolean;
  currency: string;
  exchangeRate: number;
  markupPercent: number;
};

export type OrderItem = {
  id: number;
  orderId: number;
  productId: string | null;
  name: string;
  store: string | null;
  image: string | null;
  isCustom: boolean;
  customNote: string | null;
  priceJpy: number | null;
  priceForeign: number | null;
  unitPriceIdr: number;
  priceSet: boolean;
  qty: number;
  status: ItemStatus;
  sortOrder: number;
};

export type Payment = {
  id: number;
  kind: "DP" | "LUNAS";
  method: PaymentMethod;
  amount: number;
  status: string;
  reference: string;
  paidAt: string;
};

export type OrderBase = {
  id: number;
  code: string;
  customerName: string;
  whatsapp: string;
  address: string;
  note: string | null;
  createdAt: string;
  isSample: boolean;
  trip: Trip;
};

export type OrderDetail = OrderBase & {
  items: OrderItem[];
  payments: Payment[];
  total: number;
  dpDue: number;
  dpPaid: number;
  lunasPaid: number;
  remaining: number;
  paymentStatus: "BELUM" | "DP" | "LUNAS";
  priceComplete: boolean;
  allBought: boolean;
  canFinalize: boolean;
  progressPercent: number;
};

const TRIP_COLUMNS = `
  id, country, city,
  shopping_start AS "shoppingStart",
  shopping_end AS "shoppingEnd",
  order_deadline AS "orderDeadline",
  currency, exchange_rate AS "exchangeRate",
  markup_percent AS "markupPercent", note,
  is_open AS "isOpen", is_sample AS "isSample"
`;

const PRODUCT_COLUMNS = `
  p.id, p.trip_id AS "tripId", p.name, p.store, p.category,
  p.price_foreign AS "priceForeign", p.price_idr AS "priceIdr",
  p.price_override_idr AS "priceOverrideIdr", p.image, p.description,
  p.sort_order AS "sortOrder", p.is_active AS "isActive", p.is_sample AS "isSample",
  t.currency, t.exchange_rate AS "exchangeRate", t.markup_percent AS "markupPercent"
`;

export async function getOpenTrip(): Promise<Trip | null> {
  const rows = await query<Trip>(
    `SELECT ${TRIP_COLUMNS} FROM trips WHERE is_open = TRUE ORDER BY order_deadline ASC, id ASC LIMIT 1`,
  );
  return rows[0] ?? null;
}

export async function getTripById(id: number): Promise<Trip | null> {
  const rows = await query<Trip>(`SELECT ${TRIP_COLUMNS} FROM trips WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

export async function listTrips(): Promise<Trip[]> {
  return query<Trip>(
    `SELECT ${TRIP_COLUMNS} FROM trips ORDER BY is_open DESC, order_deadline DESC, id DESC`,
  );
}

export async function getProducts(options: {
  tripId: number;
  category?: string;
  q?: string;
  includeInactive?: boolean;
}): Promise<Product[]> {
  const conditions = ["p.trip_id = $1"];
  const params: unknown[] = [options.tripId];
  if (!options.includeInactive) conditions.push("p.is_active = TRUE");
  if (options.category && options.category !== "Semua") {
    params.push(options.category);
    conditions.push(`p.category = $${params.length}`);
  }
  if (options.q) {
    params.push(`%${options.q}%`);
    conditions.push(`(p.name ILIKE $${params.length} OR p.store ILIKE $${params.length})`);
  }
  return query<Product>(
    `SELECT ${PRODUCT_COLUMNS}
     FROM products p JOIN trips t ON t.id = p.trip_id
     WHERE ${conditions.join(" AND ")}
     ORDER BY p.sort_order ASC, p.name ASC`,
    params,
  );
}

export async function getProductsByIds(ids: string[], tripId: number): Promise<Product[]> {
  if (ids.length === 0) return [];
  return query<Product>(
    `SELECT ${PRODUCT_COLUMNS}
     FROM products p JOIN trips t ON t.id = p.trip_id
     WHERE p.is_active = TRUE AND p.trip_id = $2 AND p.id = ANY($1::text[])`,
    [ids, tripId],
  );
}

export async function getOrderByCode(code: string): Promise<OrderDetail | null> {
  const orders = await query<
    OrderBase & {
      tripId: number;
      tripCountry: string;
      tripCity: string;
      tripStart: string;
      tripEnd: string;
      tripDeadline: string;
      tripCurrency: string;
      tripRate: number;
      tripMarkup: number;
      tripNote: string | null;
      tripSample: boolean;
    }
  >(
    `SELECT
       o.id, o.code, o.customer_name AS "customerName", o.whatsapp, o.address, o.note,
       o.created_at AS "createdAt", o.is_sample AS "isSample",
       t.id AS "tripId", t.country AS "tripCountry", t.city AS "tripCity",
       t.shopping_start AS "tripStart", t.shopping_end AS "tripEnd",
       t.order_deadline AS "tripDeadline", t.currency AS "tripCurrency",
       t.exchange_rate AS "tripRate", t.markup_percent AS "tripMarkup",
       t.note AS "tripNote", t.is_sample AS "tripSample"
     FROM orders o JOIN trips t ON t.id = o.trip_id
     WHERE UPPER(o.code) = UPPER($1)
     LIMIT 1`,
    [code],
  );

  const order = orders[0];
  if (!order) return null;

  const [items, payments] = await Promise.all([
    query<OrderItem>(
      `SELECT
         id, order_id AS "orderId", product_id AS "productId", name, store, image,
         is_custom AS "isCustom", custom_note AS "customNote", price_jpy AS "priceJpy",
         price_foreign AS "priceForeign", unit_price_idr AS "unitPriceIdr",
         price_set AS "priceSet", qty, status, sort_order AS "sortOrder"
       FROM order_items WHERE order_id = $1 ORDER BY sort_order ASC, id ASC`,
      [order.id],
    ),
    query<Payment>(
      `SELECT id, kind, method, amount, status, reference, paid_at AS "paidAt"
       FROM payments WHERE order_id = $1 ORDER BY paid_at ASC`,
      [order.id],
    ),
  ]);

  const trip: Trip = {
    id: order.tripId,
    country: order.tripCountry,
    city: order.tripCity,
    shoppingStart: order.tripStart,
    shoppingEnd: order.tripEnd,
    orderDeadline: order.tripDeadline,
    currency: order.tripCurrency,
    exchangeRate: order.tripRate,
    markupPercent: order.tripMarkup,
    note: order.tripNote,
    isOpen: true,
    isSample: order.tripSample,
  };

  return buildOrderDetail({ ...order, trip }, items, payments);
}

export function buildOrderDetail(
  order: OrderBase,
  items: OrderItem[],
  payments: Payment[],
): OrderDetail {
  const total = items.reduce((sum, item) => sum + item.unitPriceIdr * item.qty, 0);
  const dpPayment = payments.find((p) => p.kind === "DP");
  const lunasPayment = payments.find((p) => p.kind === "LUNAS");
  const dpPaid = dpPayment?.amount ?? 0;
  const lunasPaid = lunasPayment?.amount ?? 0;
  const dpDue = Math.ceil(total / 2);
  const remaining = Math.max(0, total - dpPaid - lunasPaid);
  const priceComplete = items.every((item) => item.priceSet);
  const allBought =
    items.length > 0 &&
    items.every((item) => item.status === "DIBELI" || item.status === "DIKIRIM") &&
    priceComplete;
  const paymentStatus = lunasPayment ? "LUNAS" : dpPayment ? "DP" : "BELUM";

  const statusWeight: Record<ItemStatus, number> = {
    DICARI: 1,
    KETEMU: 2,
    DIBELI: 3,
    DIKIRIM: 4,
  };
  const progressPercent =
    items.length === 0
      ? 0
      : Math.round(
          (items.reduce((sum, item) => sum + statusWeight[item.status], 0) /
            (items.length * 4)) *
            100,
        );

  return {
    ...order,
    items,
    payments,
    total,
    dpDue,
    dpPaid,
    lunasPaid,
    remaining,
    paymentStatus,
    priceComplete,
    allBought,
    canFinalize:
      allBought && Boolean(dpPayment) && !lunasPayment && remaining > 0,
    progressPercent,
  };
}

export type AdminOrder = {
  id: number;
  code: string;
  tripId: number;
  customerName: string;
  whatsapp: string;
  address: string;
  createdAt: string;
  isSample: boolean;
  items: OrderItem[];
  total: number;
  dpPaid: number;
  lunasPaid: number;
  remaining: number;
  paymentStatus: "BELUM" | "DP" | "LUNAS";
  priceComplete: boolean;
};

export async function listAdminOrders(options?: { tripId?: number }): Promise<AdminOrder[]> {
  const orders = await query<{
    id: number;
    code: string;
    tripId: number;
    customerName: string;
    whatsapp: string;
    address: string;
    createdAt: string;
    isSample: boolean;
  }>(
    `SELECT id, code, trip_id AS "tripId", customer_name AS "customerName",
            whatsapp, address, created_at AS "createdAt", is_sample AS "isSample"
     FROM orders
     WHERE ($1::int IS NULL OR trip_id = $1)
     ORDER BY created_at DESC, id DESC`,
    [options?.tripId ?? null],
  );

  if (orders.length === 0) return [];
  const ids = orders.map((order) => order.id);

  const [items, payments] = await Promise.all([
    query<OrderItem>(
      `SELECT id, order_id AS "orderId", product_id AS "productId", name, store, image,
              is_custom AS "isCustom", custom_note AS "customNote", price_jpy AS "priceJpy",
              price_foreign AS "priceForeign", unit_price_idr AS "unitPriceIdr",
              price_set AS "priceSet", qty, status, sort_order AS "sortOrder"
       FROM order_items WHERE order_id = ANY($1::int[])
       ORDER BY sort_order ASC, id ASC`,
      [ids],
    ),
    query<Payment>(
      `SELECT id, order_id AS "orderId", kind, method, amount, status, reference,
              paid_at AS "paidAt"
       FROM payments WHERE order_id = ANY($1::int[]) ORDER BY paid_at ASC`,
      [ids],
    ),
  ]);

  const itemMap = new Map<number, OrderItem[]>();
  for (const item of items) {
    const list = itemMap.get(item.orderId) ?? [];
    list.push(item);
    itemMap.set(item.orderId, list);
  }

  const paymentMap = new Map<number, Payment[]>();
  for (const payment of payments) {
    const orderId = (payment as Payment & { orderId: number }).orderId;
    const list = paymentMap.get(orderId) ?? [];
    list.push(payment);
    paymentMap.set(orderId, list);
  }

  return orders.map((order) => {
    const orderItems = itemMap.get(order.id) ?? [];
    const orderPayments = paymentMap.get(order.id) ?? [];
    const total = orderItems.reduce((sum, item) => sum + item.unitPriceIdr * item.qty, 0);
    const dpPaid = orderPayments.find((p) => p.kind === "DP")?.amount ?? 0;
    const lunasPaid = orderPayments.find((p) => p.kind === "LUNAS")?.amount ?? 0;
    return {
      ...order,
      items: orderItems,
      total,
      dpPaid,
      lunasPaid,
      remaining: Math.max(0, total - dpPaid - lunasPaid),
      paymentStatus: lunasPaid > 0 ? "LUNAS" : dpPaid > 0 ? "DP" : "BELUM",
      priceComplete: orderItems.every((item) => item.priceSet),
    };
  });
}

export type TripStats = {
  orderCount: number;
  omzet: number;
  modal: number;
  margin: number;
  marginPercent: number;
  dpCollected: number;
  unpaid: number;
  lunasCount: number;
  dpOnlyCount: number;
  itemCount: number;
};

export function buildTripStats(trip: Trip, orders: AdminOrder[]): TripStats {
  let omzet = 0;
  let modal = 0;
  let dpCollected = 0;
  let unpaid = 0;
  let itemCount = 0;

  for (const order of orders) {
    omzet += order.total;
    dpCollected += order.dpPaid;
    unpaid += order.remaining;
    for (const item of order.items) {
      itemCount += item.qty;
      if (item.priceForeign != null) {
        modal += item.priceForeign * trip.exchangeRate * item.qty;
      } else if (item.priceSet && item.unitPriceIdr > 0) {
        modal += (item.unitPriceIdr / (1 + trip.markupPercent / 100)) * item.qty;
      }
    }
  }

  modal = Math.round(modal);
  const margin = omzet - modal;
  return {
    orderCount: orders.length,
    omzet,
    modal,
    margin,
    marginPercent: omzet > 0 ? (margin / omzet) * 100 : 0,
    dpCollected,
    unpaid,
    lunasCount: orders.filter((order) => order.paymentStatus === "LUNAS").length,
    dpOnlyCount: orders.filter((order) => order.paymentStatus === "DP").length,
    itemCount,
  };
}
