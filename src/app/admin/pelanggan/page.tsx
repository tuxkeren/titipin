import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { listAdminOrders, listTrips, type AdminOrder } from "@/lib/data";
import { countSampleOrders } from "@/lib/sample-data";
import { AdminShell } from "@/components/admin/AdminShell";
import { PaymentBadge } from "@/components/StatusTracker";
import { formatRupiah, formatTanggalWaktu, formatWhatsapp, waLink } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pelanggan",
  robots: { index: false, follow: false },
};

type Customer = {
  whatsapp: string;
  name: string;
  address: string;
  orders: AdminOrder[];
  totalSpend: number;
  totalPaid: number;
  outstanding: number;
  lastOrderAt: string;
};

function groupCustomers(orders: AdminOrder[]): Customer[] {
  const map = new Map<string, Customer>();

  for (const order of orders) {
    const key = order.whatsapp.replace(/\D/g, "") || order.whatsapp;
    const existing = map.get(key);
    const paid = order.dpPaid + order.lunasPaid;
    if (!existing) {
      map.set(key, {
        whatsapp: order.whatsapp,
        name: order.customerName,
        address: order.address,
        orders: [order],
        totalSpend: order.total,
        totalPaid: paid,
        outstanding: order.remaining,
        lastOrderAt: order.createdAt,
      });
    } else {
      existing.orders.push(order);
      existing.totalSpend += order.total;
      existing.totalPaid += paid;
      existing.outstanding += order.remaining;
      if (order.createdAt > existing.lastOrderAt) {
        existing.name = order.customerName;
        existing.address = order.address;
        existing.lastOrderAt = order.createdAt;
      }
    }
  }

  return [...map.values()].sort((a, b) => b.totalSpend - a.totalSpend);
}

export default async function PelangganPage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin");

  const params = await searchParams;
  const [trips, sampleCount] = await Promise.all([listTrips(), countSampleOrders()]);
  const showAll = params.trip === "all";
  const requested = Number(params.trip);
  const trip =
    trips.find((item) => item.id === requested) ??
    trips.find((item) => item.isOpen) ??
    trips[0] ??
    null;

  const orders = await listAdminOrders(showAll ? undefined : trip ? { tripId: trip.id } : undefined);
  const customers = groupCustomers(orders);
  const totalSpend = customers.reduce((sum, customer) => sum + customer.totalSpend, 0);
  const repeat = customers.filter((customer) => customer.orders.length > 1).length;
  const outstanding = customers.reduce((sum, customer) => sum + customer.outstanding, 0);

  return (
    <AdminShell
      title="Pelanggan"
      subtitle="Riwayat belanja semua pelanggan. Klik nomor WhatsApp untuk chat langsung."
      trips={trips}
      tripId={showAll ? null : trip?.id ?? null}
      basePath="/admin/pelanggan"
      active="pelanggan"
      email={session.email}
      sampleCount={sampleCount}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={trip ? `/admin/pelanggan?trip=${trip.id}` : "/admin/pelanggan"}
          className={`rounded-full px-3.5 py-2 text-[11px] font-extrabold transition ${!showAll ? "bg-brand-600 text-white" : "bg-white text-muted ring-1 ring-line hover:text-brand-700"}`}
        >
          Trip {trip ? trip.country : "ini"}
        </Link>
        <Link
          href="/admin/pelanggan?trip=all"
          className={`rounded-full px-3.5 py-2 text-[11px] font-extrabold transition ${showAll ? "bg-brand-600 text-white" : "bg-white text-muted ring-1 ring-line hover:text-brand-700"}`}
        >
          Semua trip
        </Link>
        <span className="ml-auto text-[11px] text-muted">
          {customers.length} pelanggan · {orders.length} pesanan
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">Pelanggan</p>
          <p className="mt-1 text-xl font-extrabold text-ink">{customers.length}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">Repeat order</p>
          <p className="mt-1 text-xl font-extrabold text-ink">{repeat}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">Total belanja</p>
          <p className="mt-1 truncate text-xl font-extrabold text-ink">{formatRupiah(totalSpend)}</p>
        </div>
        <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">Belum dibayar</p>
          <p className="mt-1 truncate text-xl font-extrabold text-brand-700">{formatRupiah(outstanding)}</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {customers.map((customer) => (
          <article key={customer.whatsapp} className="card overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-line bg-sand/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-brand-600 text-sm font-extrabold text-white">
                  {customer.name.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-extrabold text-ink">{customer.name}</h2>
                    {customer.orders.every((order) => order.isSample) ? (
                      <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-bold text-brand-700">contoh</span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                    <a
                      href={waLink(customer.whatsapp, `Halo ${customer.name}, ini admin Titipin.`)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-emerald-700 hover:underline"
                    >
                      {formatWhatsapp(customer.whatsapp)}
                    </a>
                    <span>·</span>
                    <span>{customer.orders.length} pesanan</span>
                    <span>·</span>
                    <span>terakhir {formatTanggalWaktu(customer.lastOrderAt)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-end gap-5 text-right">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Total belanja</p>
                  <p className="text-sm font-extrabold text-ink">{formatRupiah(customer.totalSpend)}</p>
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Sisa</p>
                  <p className={`text-sm font-extrabold ${customer.outstanding > 0 ? "text-brand-700" : "text-emerald-600"}`}>
                    {formatRupiah(customer.outstanding)}
                  </p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-line">
              {customer.orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.code}`}
                  className="flex flex-col gap-2 px-4 py-3 text-xs transition hover:bg-sand/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-extrabold text-ink">{order.code}</span>
                    <span className="text-[10px] text-muted">{formatTanggalWaktu(order.createdAt)}</span>
                    <PaymentBadge status={order.paymentStatus} />
                  </div>
                  <div className="flex items-center gap-4 text-[11px]">
                    <span className="text-muted">{order.items.length} item</span>
                    <span className="font-bold text-ink">{formatRupiah(order.total)}</span>
                    <span className="text-brand-700">sisa {formatRupiah(order.remaining)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </article>
        ))}

        {customers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center">
            <p className="text-3xl" aria-hidden="true">👥</p>
            <p className="mt-3 text-sm font-extrabold text-ink">Belum ada pelanggan</p>
            <p className="mt-1 text-xs text-muted">Pelanggan muncul otomatis setelah ada pesanan masuk.</p>
          </div>
        ) : null}
      </div>
    </AdminShell>
  );
}
