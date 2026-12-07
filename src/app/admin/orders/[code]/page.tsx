import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getOrderByCode, listTrips } from "@/lib/data";
import { countSampleOrders } from "@/lib/sample-data";
import { AdminShell } from "@/components/admin/AdminShell";
import { PaymentBadge } from "@/components/StatusTracker";
import { CopyButton } from "@/components/CopyButton";
import { setCustomItemPriceAction, setItemStatusAction } from "@/app/actions";
import { ITEM_STATUSES, STATUS_META, PAYMENT_META } from "@/lib/constants";
import { formatRupiah, formatTanggalWaktu, formatWhatsapp, waLink } from "@/lib/format";
import { formatForeign, formatRate } from "@/lib/currency";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Pesanan ${decodeURIComponent(code)}`, robots: { index: false, follow: false } };
}

export default async function AdminOrderPage({ params }: { params: Promise<{ code: string }> }) {
  const session = await getAdminSession();
  if (!session) redirect("/admin");

  const { code } = await params;
  const [order, trips, sampleCount] = await Promise.all([
    getOrderByCode(decodeURIComponent(code)),
    listTrips(),
    countSampleOrders(),
  ]);
  if (!order) notFound();

  return (
    <AdminShell
      title={order.code}
      subtitle={`${order.customerName} · ${formatWhatsapp(order.whatsapp)} · ${formatTanggalWaktu(order.createdAt)}`}
      trips={trips}
      tripId={order.trip.id}
      basePath="/admin"
      active="ringkasan"
      email={session.email}
      sampleCount={sampleCount}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link href={`/admin?trip=${order.trip.id}`} className="text-xs font-bold text-brand-700 hover:text-brand-800">
          ← Kembali ke pesanan
        </Link>
        <span className="text-muted">·</span>
        <PaymentBadge status={order.paymentStatus} />
        {order.isSample ? (
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-bold text-brand-700">data contoh</span>
        ) : null}
        <CopyButton value={order.code} className="ml-auto bg-sand text-ink hover:bg-brand-100" />
        <Link href={`/status/${order.code}`} target="_blank" className="rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-extrabold text-ink transition hover:border-brand-300 hover:text-brand-700">
          Lihat halaman pelanggan ↗
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_21rem] lg:items-start">
        <section className="space-y-3">
          <div className="flex items-end justify-between gap-3 px-1">
            <div>
              <h2 className="text-lg font-extrabold text-ink">Status tiap barang</h2>
              <p className="mt-0.5 text-xs text-muted">
                Klik salah satu status untuk mengubahnya. Halaman cek status pelanggan langsung ikut berubah.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-muted">{order.items.length} item</span>
          </div>

          {order.items.map((item) => (
            <article key={item.id} className="card overflow-hidden">
              <div className="flex items-start gap-3 p-4">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                  {item.image ? (
                    <img src={item.image} alt="" width={96} height={96} className="size-full object-cover" />
                  ) : (
                    <span className="grid size-full place-items-center text-xl" aria-hidden="true">📝</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-ink">{item.name}</h3>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {item.isCustom ? "Request khusus" : item.store} · qty {item.qty}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-ink">
                        {item.priceSet ? formatRupiah(item.unitPriceIdr * item.qty) : "Harga menyusul"}
                      </p>
                      <p className="text-[10px] text-muted">
                        {item.isCustom
                          ? item.priceSet
                            ? `${formatRupiah(item.unitPriceIdr)} / item`
                            : "belum dihargai"
                          : item.priceForeign != null
                            ? `${formatForeign(item.priceForeign, order.trip.currency)} / item`
                            : ""}
                      </p>
                    </div>
                  </div>

                  <form action={setItemStatusAction} className="mt-3">
                    <input type="hidden" name="itemId" value={item.id} />
                    <input type="hidden" name="code" value={order.code} />
                    <div className="flex flex-wrap gap-1.5">
                      {ITEM_STATUSES.map((status) => {
                        const active = item.status === status;
                        return (
                          <button
                            key={status}
                            type="submit"
                            name="status"
                            value={status}
                            aria-pressed={active}
                            className={`rounded-full border px-3 py-1.5 text-[10px] font-extrabold transition ${
                              active
                                ? "border-brand-600 bg-brand-600 text-white"
                                : "border-line bg-white text-muted hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                            }`}
                          >
                            {STATUS_META[status].label}
                          </button>
                        );
                      })}
                    </div>
                  </form>

                  {item.isCustom ? (
                    <form action={setCustomItemPriceAction} className="mt-3 flex flex-col gap-2 rounded-xl bg-sand/60 p-2.5 sm:flex-row sm:items-end">
                      <input type="hidden" name="itemId" value={item.id} />
                      <input type="hidden" name="code" value={order.code} />
                      <div className="flex-1">
                        <label htmlFor={`price-${item.id}`} className="mb-1 block text-[9px] font-extrabold uppercase tracking-wider text-muted">
                          Harga request (Rp)
                        </label>
                        <input
                          id={`price-${item.id}`}
                          name="price"
                          className="field !py-2 !text-xs"
                          inputMode="numeric"
                          placeholder="Contoh: 450000"
                          defaultValue={item.priceSet ? new Intl.NumberFormat("id-ID").format(item.unitPriceIdr) : ""}
                        />
                      </div>
                      <button type="submit" className="rounded-full bg-brand-600 px-4 py-2.5 text-[11px] font-extrabold text-white transition hover:bg-brand-700">
                        Simpan harga
                      </button>
                    </form>
                  ) : null}

                  {!item.priceSet ? (
                    <p className="mt-2 text-[10px] font-semibold text-amber-700">
                      Isi harga request supaya total dan pelunasan pelanggan bisa dihitung.
                    </p>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="card overflow-hidden">
            <div className="border-b border-line bg-sand/60 px-5 py-4">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">Pembayaran</p>
              <div className="mt-1.5">
                <PaymentBadge status={order.paymentStatus} />
              </div>
            </div>
            <dl className="space-y-2 px-5 py-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Total</dt>
                <dd className="font-extrabold text-ink">{formatRupiah(order.total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">DP dibayar</dt>
                <dd className="font-bold text-emerald-600">{formatRupiah(order.dpPaid)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Pelunasan</dt>
                <dd className="font-bold text-emerald-600">{formatRupiah(order.lunasPaid)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2">
                <dt className="font-extrabold text-ink">Sisa</dt>
                <dd className="text-lg font-extrabold text-brand-700">{formatRupiah(order.remaining)}</dd>
              </div>
            </dl>

            {order.payments.length > 0 ? (
              <ul className="space-y-2 border-t border-line px-5 py-4 text-[11px]">
                {order.payments.map((payment) => (
                  <li key={payment.id} className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-ink">{payment.kind} · {PAYMENT_META[payment.method].label}</p>
                      <p className="mt-0.5 text-[9px] text-muted">{formatTanggalWaktu(payment.paidAt)}</p>
                      <p className="font-mono text-[9px] text-muted">{payment.reference}</p>
                    </div>
                    <span className="shrink-0 font-extrabold text-emerald-600">{formatRupiah(payment.amount)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-t border-line px-5 py-4 text-[11px] text-muted">Belum ada pembayaran masuk.</p>
            )}
          </div>

          <div className="card p-5 text-sm">
            <h2 className="text-sm font-extrabold text-ink">Pelanggan</h2>
            <p className="mt-2 font-bold text-ink">{order.customerName}</p>
            <a
              href={waLink(order.whatsapp, `Halo ${order.customerName}, ini admin Titipin soal pesanan ${order.code}.`)}
              target="_blank"
              rel="noreferrer"
              className="mt-0.5 inline-block text-xs font-bold text-emerald-700 hover:underline"
            >
              {formatWhatsapp(order.whatsapp)}
            </a>
            <p className="mt-2 text-xs leading-relaxed text-muted">{order.address}</p>
            {order.note ? (
              <p className="mt-3 rounded-lg bg-sand px-3 py-2 text-[11px] italic text-muted">“{order.note}”</p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-line bg-white/70 p-4 text-[11px] leading-relaxed text-muted">
            <p className="font-extrabold text-ink">Info trip</p>
            <p className="mt-1">
              {order.trip.country} · {order.trip.currency} 1 = Rp {formatRate(order.trip.exchangeRate)} · markup {order.trip.markupPercent}%
            </p>
            <p className="mt-1">Harga sudah termasuk jasa titip.</p>
          </div>
        </aside>
      </div>
    </AdminShell>
  );
}
