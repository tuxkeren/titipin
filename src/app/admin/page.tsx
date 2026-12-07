import Link from "next/link";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { buildTripStats, listAdminOrders, listTrips } from "@/lib/data";
import { countSampleOrders } from "@/lib/sample-data";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminShell } from "@/components/admin/AdminShell";
import { PaymentBadge } from "@/components/StatusTracker";
import { formatRupiah, formatTanggalRange, formatTanggalWaktu } from "@/lib/format";
import { formatRate } from "@/lib/currency";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel admin",
  robots: { index: false, follow: false },
};

function StatCard({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: string;
  hint: string;
  accent?: boolean;
}) {
  return (
    <div className={`rounded-2xl border p-4 ${accent ? "border-brand-200 bg-brand-50/60" : "border-line bg-white"}`}>
      <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className={`mt-1.5 text-xl font-extrabold tracking-tight ${accent ? "text-brand-700" : "text-ink"}`}>{value}</p>
      <p className="mt-1 text-[10px] leading-relaxed text-muted">{hint}</p>
    </div>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string; reset?: string; tripbaru?: string }>;
}) {
  const session = await getAdminSession();

  if (!session) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#fbf7f2] px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-600 text-white shadow-[0_18px_30px_-18px_rgba(217,74,21,0.8)]">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
            </span>
            <p className="eyebrow mt-5">Khusus pemilik</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">Masuk ke panel admin</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Kelola trip, katalog, pesanan, dan status titipan dari satu tempat.
            </p>
          </div>
          <div className="card mt-7 p-5 sm:p-6">
            <AdminLogin />
          </div>
          <p className="mt-4 text-center text-[11px] text-muted">
            Bukan admin?{" "}
            <Link href="/" className="font-bold text-brand-700 hover:text-brand-800">Balik ke toko</Link>
          </p>
        </div>
      </div>
    );
  }

  const params = await searchParams;
  const [trips, sampleCount] = await Promise.all([listTrips(), countSampleOrders()]);

  const requested = Number(params.trip);
  const trip =
    trips.find((item) => item.id === requested) ??
    trips.find((item) => item.isOpen) ??
    trips[0] ??
    null;

  const orders = trip ? await listAdminOrders({ tripId: trip.id }) : [];
  const stats = trip ? buildTripStats(trip, orders) : null;

  return (
    <AdminShell
      title="Kelola titipan"
      subtitle="Pantau omzet, status barang, dan pembayaran tiap trip. Semua perubahan langsung tampil di halaman pelanggan."
      trips={trips}
      tripId={trip?.id ?? null}
      basePath="/admin"
      active="ringkasan"
      email={session.email}
      sampleCount={sampleCount}
    >
      {params.reset ? (
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <span aria-hidden="true">✅</span>
          Data contoh berhasil direset. 8 pelanggan dan 15 pesanan contoh sudah dibuat ulang.
        </div>
      ) : null}
      {params.tripbaru ? (
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <span aria-hidden="true">🎉</span>
          Trip baru berhasil dibuat. Sekarang tambahkan barang ke katalognya.
          <Link href={`/admin/katalog?trip=${trip?.id}`} className="ml-auto shrink-0 font-extrabold underline underline-offset-2">
            Tambah barang
          </Link>
        </div>
      ) : null}

      {!trip || !stats ? (
        <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <span className="text-4xl" aria-hidden="true">🧳</span>
          <h2 className="mt-4 text-xl font-extrabold text-ink">Belum ada trip</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Buat trip pertama dulu, lalu isi katalog dan mulai terima titipan.
          </p>
          <Link href="/admin/trips/new" className="btn-primary mt-6">Buat trip pertama</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-2xl" aria-hidden="true">
                {trip.currency === "JPY" ? "🇯🇵" : trip.currency === "KRW" ? "🇰🇷" : "🧳"}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-ink">
                    {trip.country}{trip.city ? ` · ${trip.city}` : ""}
                  </h2>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${trip.isOpen ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"}`}>
                    {trip.isOpen ? "Buka di beranda" : "Tidak aktif"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {trip.currency} 1 = Rp {formatRate(trip.exchangeRate)} · markup {trip.markupPercent}% ·
                  belanja {formatTanggalRange(trip.shoppingStart, trip.shoppingEnd)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/admin/katalog?trip=${trip.id}`} className="btn-secondary !py-2 !text-xs">
                + Tambah barang
              </Link>
              <Link href="/admin/trips/new" className="btn-primary !py-2 !text-xs">
                + Trip baru
              </Link>
            </div>
          </div>

          {/* RINGKASAN TRIP */}
          <section className="mt-5">
            <div className="flex items-end justify-between gap-3">
              <h2 className="text-lg font-extrabold text-ink">Ringkasan trip</h2>
              <p className="text-[11px] font-semibold text-muted">{stats.itemCount} item titipan</p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
              <StatCard
                label="Jumlah pesanan"
                value={String(stats.orderCount)}
                hint={`${stats.lunasCount} lunas · ${stats.dpOnlyCount} baru DP${stats.orderCount - stats.lunasCount - stats.dpOnlyCount > 0 ? ` · ${stats.orderCount - stats.lunasCount - stats.dpOnlyCount} belum bayar` : ""}`}
              />
              <StatCard label="Omzet" value={formatRupiah(stats.omzet)} hint="Total nilai titipan di trip ini" />
              <StatCard label="Modal" value={formatRupiah(stats.modal)} hint="Perkiraan harga barang sebelum jasa titip" />
              <StatCard
                label="Margin"
                value={formatRupiah(stats.margin)}
                hint={`${stats.marginPercent.toFixed(1)}% dari omzet`}
                accent
              />
              <StatCard label="DP terkumpul" value={formatRupiah(stats.dpCollected)} hint="Uang muka yang sudah masuk" />
              <StatCard label="Belum dibayar" value={formatRupiah(stats.unpaid)} hint="Sisa tagihan semua pesanan" />
            </div>
          </section>

          {/* ORDERS */}
          <section className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-ink">Pesanan di trip ini</h2>
                <p className="mt-1 text-xs text-muted">
                  Pesanan dari halaman publik otomatis masuk ke tabel ini.
                </p>
              </div>
              <div className="flex gap-2">
                <Link href={`/admin/pelanggan?trip=${trip.id}`} className="btn-secondary !py-2 !text-xs">
                  Lihat pelanggan
                </Link>
              </div>
            </div>

            <div className="mt-3 hidden overflow-hidden rounded-2xl border border-line bg-white md:block">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-sand/60 text-[10px] uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-extrabold">Kode / tanggal</th>
                    <th className="px-4 py-3 font-extrabold">Pelanggan</th>
                    <th className="px-4 py-3 font-extrabold">Barang</th>
                    <th className="px-4 py-3 text-right font-extrabold">Total</th>
                    <th className="px-4 py-3 text-right font-extrabold">DP</th>
                    <th className="px-4 py-3 text-right font-extrabold">Sisa</th>
                    <th className="px-4 py-3 font-extrabold">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {orders.map((order) => {
                    const itemSummary = order.items.map((item) => `${item.name} ×${item.qty}`).join(", ");
                    return (
                      <tr key={order.id} className="transition hover:bg-sand/30">
                        <td className="px-4 py-3 align-top">
                          <Link href={`/admin/orders/${order.code}`} className="font-mono font-extrabold text-ink hover:text-brand-700">
                            {order.code}
                          </Link>
                          <p className="mt-0.5 text-[10px] text-muted">{formatTanggalWaktu(order.createdAt)}</p>
                          {order.isSample ? (
                            <span className="mt-1 inline-flex rounded-full bg-brand-50 px-1.5 py-0.5 text-[9px] font-bold text-brand-700">contoh</span>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <p className="font-bold text-ink">{order.customerName}</p>
                          <p className="mt-0.5 text-[10px] text-muted">{order.whatsapp}</p>
                        </td>
                        <td className="max-w-[16rem] px-4 py-3 align-top">
                          <p className="line-clamp-2 text-[11px] leading-relaxed text-muted" title={itemSummary}>
                            {itemSummary}
                          </p>
                          <p className="mt-0.5 text-[10px] font-semibold text-ink">{order.items.length} jenis</p>
                        </td>
                        <td className="px-4 py-3 text-right align-top font-extrabold text-ink">{formatRupiah(order.total)}</td>
                        <td className="px-4 py-3 text-right align-top text-muted">{formatRupiah(order.dpPaid)}</td>
                        <td className="px-4 py-3 text-right align-top font-bold text-brand-700">{formatRupiah(order.remaining)}</td>
                        <td className="px-4 py-3 align-top">
                          <PaymentBadge status={order.paymentStatus} />
                        </td>
                        <td className="px-4 py-3 text-right align-top">
                          <Link
                            href={`/admin/orders/${order.code}`}
                            className="inline-flex rounded-full bg-sand px-3 py-1.5 text-[10px] font-extrabold text-ink transition hover:bg-brand-600 hover:text-white"
                          >
                            Kelola
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {orders.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <p className="text-3xl" aria-hidden="true">📭</p>
                  <p className="mt-3 text-sm font-extrabold text-ink">Belum ada pesanan di trip ini</p>
                  <p className="mt-1 text-xs text-muted">Pesanan baru dari halaman publik akan muncul otomatis.</p>
                </div>
              ) : null}
            </div>

            {/* Mobile orders */}
            <div className="mt-3 space-y-2.5 md:hidden">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.code}`}
                  className="block rounded-2xl border border-line bg-white p-4 transition hover:border-brand-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm font-extrabold text-ink">{order.code}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{order.customerName} · {order.whatsapp}</p>
                    </div>
                    <PaymentBadge status={order.paymentStatus} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-[11px] text-muted">
                    {order.items.map((item) => `${item.name} ×${item.qty}`).join(", ")}
                  </p>
                  <div className="mt-3 flex items-end justify-between border-t border-line pt-2.5">
                    <div className="text-[10px] text-muted">
                      DP {formatRupiah(order.dpPaid)} · Sisa{" "}
                      <span className="font-bold text-brand-700">{formatRupiah(order.remaining)}</span>
                    </div>
                    <p className="text-sm font-extrabold text-ink">{formatRupiah(order.total)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </AdminShell>
  );
}
