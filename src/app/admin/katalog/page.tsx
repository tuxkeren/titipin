import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getProducts, listTrips } from "@/lib/data";
import { countSampleOrders } from "@/lib/sample-data";
import { AdminShell } from "@/components/admin/AdminShell";
import { AddProductForm } from "@/components/admin/AddProductForm";
import { setProductOverrideAction } from "@/app/actions";
import { formatRupiah } from "@/lib/format";
import { computeSellingPrice, formatForeign, formatRate } from "@/lib/currency";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog admin",
  robots: { index: false, follow: false },
};

export default async function AdminKatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string; ditambah?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin");

  const params = await searchParams;
  const [trips, sampleCount] = await Promise.all([listTrips(), countSampleOrders()]);
  const requested = Number(params.trip);
  const trip =
    trips.find((item) => item.id === requested) ??
    trips.find((item) => item.isOpen) ??
    trips[0] ??
    null;

  if (!trip) {
    return (
      <AdminShell
        title="Katalog"
        subtitle="Belum ada trip. Buat trip dulu untuk mulai menambah barang."
        trips={trips}
        tripId={null}
        basePath="/admin/katalog"
        active="katalog"
        email={session.email}
        sampleCount={sampleCount}
      >
        <Link href="/admin/trips/new" className="btn-primary">Buat trip dulu</Link>
      </AdminShell>
    );
  }

  const products = await getProducts({ tripId: trip.id, includeInactive: true });

  return (
    <AdminShell
      title="Katalog trip"
      subtitle={`${trip.country}${trip.city ? ` · ${trip.city}` : ""}. Harga barang dimasukkan dalam ${trip.currency}, lalu dikonversi ke Rupiah.`}
      trips={trips}
      tripId={trip.id}
      basePath="/admin/katalog"
      active="katalog"
      email={session.email}
      sampleCount={sampleCount}
    >
      {params.ditambah ? (
        <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          ✅ Barang berhasil ditambahkan ke katalog {trip.country}.
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_23rem] lg:items-start">
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-ink">Barang di katalog</h2>
              <p className="mt-0.5 text-xs text-muted">{products.length} barang · harga sudah termasuk jasa titip</p>
            </div>
            <Link href="#tambah-barang" className="btn-primary !py-2 !text-xs lg:hidden">
              + Tambah barang
            </Link>
          </div>

          {products.map((product) => {
            const basePrice = computeSellingPrice(product.priceForeign, trip.exchangeRate, trip.markupPercent);
            return (
              <article key={product.id} className="card overflow-hidden p-4">
                <div className="flex items-start gap-3">
                  <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <img src={product.image} alt="" width={96} height={96} className="size-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold text-ink">{product.name}</h3>
                        <p className="mt-0.5 text-[11px] text-muted">{product.store} · {product.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-ink">{formatRupiah(product.priceIdr)}</p>
                        <p className="text-[10px] text-muted">{formatForeign(product.priceForeign, trip.currency)}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-sand px-2 py-0.5 text-[9px] font-bold text-muted">
                        {trip.currency} × Rp {formatRate(trip.exchangeRate)} × {trip.markupPercent}%
                      </span>
                      {product.priceOverrideIdr ? (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700 ring-1 ring-amber-200">
                          Override manual
                        </span>
                      ) : null}
                      {product.isSample ? (
                        <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-bold text-brand-700">contoh</span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <form
                  action={setProductOverrideAction}
                  className="mt-3 flex flex-col gap-2 rounded-xl bg-sand/50 p-2.5 sm:flex-row sm:items-end"
                >
                  <input type="hidden" name="productId" value={product.id} />
                  <input type="hidden" name="tripId" value={trip.id} />
                  <div className="flex-1">
                    <label htmlFor={`override-${product.id}`} className="mb-1 block text-[9px] font-extrabold uppercase tracking-wider text-muted">
                      Override harga Rupiah
                    </label>
                    <input
                      id={`override-${product.id}`}
                      name="overrideIdr"
                      className="field !py-2 !text-xs"
                      inputMode="numeric"
                      placeholder={`Otomatis ${formatRupiah(basePrice)}`}
                      defaultValue={product.priceOverrideIdr ? new Intl.NumberFormat("id-ID").format(product.priceOverrideIdr) : ""}
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-white px-4 py-2.5 text-[11px] font-extrabold text-brand-700 ring-1 ring-line transition hover:bg-brand-600 hover:text-white"
                  >
                    Simpan harga
                  </button>
                </form>
              </article>
            );
          })}

          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-white px-5 py-14 text-center">
              <p className="text-3xl" aria-hidden="true">🛍️</p>
              <p className="mt-3 text-sm font-extrabold text-ink">Katalog trip ini masih kosong</p>
              <p className="mt-1 text-xs text-muted">Tambah barang pertama lewat form di samping.</p>
            </div>
          ) : null}
        </section>

        <aside className="lg:sticky lg:top-24">
          <AddProductForm
            tripId={trip.id}
            currency={trip.currency}
            exchangeRate={trip.exchangeRate}
            markupPercent={trip.markupPercent}
          />
          <p className="mt-3 rounded-2xl border border-line bg-white/70 px-4 py-3 text-[10px] leading-relaxed text-muted">
            Override hanya mengubah harga jual. Harga barang lama yang sudah dipesan tetap
            memakai harga saat pesanan dibuat.
          </p>
        </aside>
      </div>
    </AdminShell>
  );
}
