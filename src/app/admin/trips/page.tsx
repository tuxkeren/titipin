import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { buildTripStats, listAdminOrders, listTrips } from "@/lib/data";
import { countSampleOrders } from "@/lib/sample-data";
import { AdminShell } from "@/components/admin/AdminShell";
import { activateTripAction } from "@/app/actions";
import { formatRupiah, formatTanggalRange, formatTanggalWaktu } from "@/lib/format";
import { formatRate } from "@/lib/currency";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daftar trip",
  robots: { index: false, follow: false },
};

export default async function TripsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin");

  const [trips, sampleCount] = await Promise.all([listTrips(), countSampleOrders()]);
  const withStats = await Promise.all(
    trips.map(async (trip) => {
      const orders = await listAdminOrders({ tripId: trip.id });
      return { trip, stats: buildTripStats(trip, orders) };
    }),
  );

  return (
    <AdminShell
      title="Trip"
      subtitle="Semua trip yang pernah kamu buat. Hanya satu trip yang bisa tampil sebagai trip aktif di beranda."
      trips={trips}
      tripId={null}
      basePath="/admin/trips"
      active="trip"
      email={session.email}
      sampleCount={sampleCount}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{trips.length} trip tersimpan</p>
        <Link href="/admin/trips/new" className="btn-primary !py-2.5 !text-sm">
          + Buat trip baru
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {withStats.map(({ trip, stats }) => (
          <article key={trip.id} className="card p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex items-start gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-2xl" aria-hidden="true">
                  {trip.currency === "JPY" ? "🇯🇵" : trip.currency === "KRW" ? "🇰🇷" : "🧳"}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-ink">
                      {trip.country}{trip.city ? ` · ${trip.city}` : ""}
                    </h2>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${trip.isOpen ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"}`}>
                      {trip.isOpen ? "Aktif di beranda" : "Tidak aktif"}
                    </span>
                    {trip.isSample ? (
                      <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-extrabold text-brand-700">Data contoh</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    Belanja {formatTanggalRange(trip.shoppingStart, trip.shoppingEnd)} · deadline {formatTanggalWaktu(trip.orderDeadline)}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {trip.currency} 1 = Rp {formatRate(trip.exchangeRate)} · markup {trip.markupPercent}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Pesanan</p>
                  <p className="mt-0.5 font-extrabold text-ink">{stats.orderCount}</p>
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Omzet</p>
                  <p className="mt-0.5 font-extrabold text-ink">{formatRupiah(stats.omzet)}</p>
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Margin</p>
                  <p className="mt-0.5 font-extrabold text-brand-700">{formatRupiah(stats.margin)}</p>
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted">Belum dibayar</p>
                  <p className="mt-0.5 font-extrabold text-ink">{formatRupiah(stats.unpaid)}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
              <Link href={`/admin?trip=${trip.id}`} className="rounded-full bg-brand-600 px-3.5 py-2 text-[11px] font-extrabold text-white transition hover:bg-brand-700">
                Buka dashboard
              </Link>
              <Link href={`/admin/katalog?trip=${trip.id}`} className="rounded-full bg-sand px-3.5 py-2 text-[11px] font-extrabold text-ink transition hover:bg-brand-100">
                Kelola katalog
              </Link>
              {!trip.isOpen ? (
                <form action={activateTripAction}>
                  <input type="hidden" name="tripId" value={trip.id} />
                  <button type="submit" className="rounded-full border border-line bg-white px-3.5 py-2 text-[11px] font-extrabold text-muted transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700">
                    Jadikan trip aktif
                  </button>
                </form>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
