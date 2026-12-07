import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getOrderByCode } from "@/lib/data";
import { PaymentBadge } from "@/components/StatusTracker";
import { MockPayment } from "@/components/MockPayment";
import { formatRupiah, formatTanggalRange, formatWhatsapp } from "@/lib/format";
import { STATUS_META } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Pembayaran ${decodeURIComponent(code)}` };
}

export default async function CheckoutPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const order = await getOrderByCode(decodeURIComponent(code));

  if (!order) notFound();

  const hasUnpriced = order.items.some((item) => !item.priceSet);

  return (
    <div>
      <section className="border-b border-line bg-sand/60">
        <div className="container-page py-9 sm:py-12">
          <nav className="text-xs font-semibold text-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-700">Beranda</Link>
            <span className="mx-2">/</span>
            <Link href="/titip" className="hover:text-brand-700">Form titip</Link>
            <span className="mx-2">/</span>
            <span className="text-ink">Pembayaran</span>
          </nav>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Langkah terakhir</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Selesaikan DP-nya dulu, yuk.
              </h1>
              <p className="mt-2 text-sm text-muted">
                Pesanan <span className="font-extrabold text-ink">{order.code}</span> sudah kami simpan.
              </p>
            </div>
            <PaymentBadge status={order.paymentStatus} />
          </div>
        </div>
      </section>

      <div className="border-b border-amber-200 bg-amber-50">
        <div className="container-page flex items-center gap-3 py-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-amber-200 text-amber-900" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 8v5m0 3h.01" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </span>
          <p className="text-xs font-bold leading-relaxed text-amber-900 sm:text-sm">
            Mode demo: pembayaran simulasi. Nggak ada uang yang benar-benar ditagih.
          </p>
        </div>
      </div>

      <section className="container-page py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_23rem] lg:items-start">
          <div className="space-y-5">
            <div className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-sand/50 px-5 py-4">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Ringkasan pesanan</p>
                  <p className="mt-1 text-sm font-bold text-ink">{order.code}</p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-muted ring-1 ring-line">
                  {order.items.length} jenis barang
                </span>
              </div>

              <ul className="divide-y divide-line">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-start gap-3 px-5 py-4">
                    <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                      {item.image ? (
                        <img src={item.image} alt="" width={96} height={96} loading="lazy" className="size-full object-cover" />
                      ) : (
                        <span className="grid size-full place-items-center text-xl" aria-hidden="true">📝</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold leading-snug text-ink">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {item.isCustom ? "Request khusus" : item.store} · {item.qty} ×{" "}
                        {item.priceSet ? formatRupiah(item.unitPriceIdr) : "harga menyusul"}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold text-muted">
                          {STATUS_META[item.status].label}
                        </span>
                        {!item.priceSet ? (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">
                            Menunggu harga admin
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-extrabold text-ink">
                      {item.priceSet ? formatRupiah(item.unitPriceIdr * item.qty) : "—"}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="space-y-2 border-t border-line bg-sand/30 px-5 py-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Total barang</dt>
                  <dd className="font-bold text-ink">{formatRupiah(order.total)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">DP 50% dibayar sekarang</dt>
                  <dd className="font-extrabold text-brand-700">{formatRupiah(order.dpDue)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Sisa setelah DP</dt>
                  <dd className="font-bold text-ink">{formatRupiah(order.total - order.dpDue)}</dd>
                </div>
              </dl>
            </div>

            {hasUnpriced ? (
              <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
                <span className="text-lg" aria-hidden="true">📝</span>
                <p>
                  Ada request khusus yang harganya belum diisi admin. Total di atas baru menghitung
                  barang katalog. Nanti total dan sisa tagihan akan menyesuaikan otomatis setelah
                  harga request-nya masuk.
                </p>
              </div>
            ) : null}

            <div className="card p-5">
              <h2 className="text-base font-extrabold text-ink">Dikirim ke siapa?</h2>
              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Nama</p>
                  <p className="mt-0.5 font-semibold text-ink">{order.customerName}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">WhatsApp</p>
                  <p className="mt-0.5 font-semibold text-ink">{formatWhatsapp(order.whatsapp)}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Alamat</p>
                  <p className="mt-0.5 leading-relaxed text-ink">{order.address}</p>
                </div>
              </div>
              <p className="mt-4 rounded-xl bg-sand px-3 py-2 text-[11px] leading-relaxed text-muted">
                Trip {order.trip.country} · belanja {formatTanggalRange(order.trip.shoppingStart, order.trip.shoppingEnd)} ·
                harga sudah termasuk jasa titip {order.trip.markupPercent}%.
              </p>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24">
            <div className="card overflow-hidden">
              <div className="border-b border-line bg-brand-600 px-5 py-4 text-white">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-100">
                  {order.paymentStatus === "BELUM" ? "Bayar DP" : "Status pembayaran"}
                </p>
                <p className="mt-1 text-2xl font-extrabold tracking-tight">
                  {order.paymentStatus === "BELUM"
                    ? formatRupiah(order.dpDue)
                    : order.paymentStatus === "DP"
                      ? "DP sudah dibayar"
                      : "Sudah lunas"}
                </p>
                <p className="mt-1 text-xs text-brand-50/90">
                  {order.paymentStatus === "BELUM"
                    ? "DP 50% dari total pesanan"
                    : "Terima kasih, pembayarannya tercatat."}
                </p>
              </div>

              <div className="p-5">
                {order.paymentStatus === "BELUM" && order.total > 0 ? (
                  <>
                    <p className="mb-3 text-xs leading-relaxed text-muted">
                      Pilih metode pembayaran simulasi di bawah. Status DP langsung diperbarui
                      setelah tombol bayar ditekan.
                    </p>
                    <MockPayment
                      code={order.code}
                      kind="DP"
                      amount={order.dpDue}
                      continueHref={`/konfirmasi/${order.code}?baru=1`}
                      continueLabel="Lihat konfirmasi"
                    />
                  </>
                ) : order.paymentStatus === "BELUM" ? (
                  <div className="text-center">
                    <span className="text-3xl" aria-hidden="true">⏳</span>
                    <p className="mt-3 text-sm font-extrabold text-ink">Harga masih diproses admin</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      Total pesanan masih Rp 0 karena semua barangnya request khusus. Admin akan
                      mengisi harga dulu, setelah itu tombol pembayaran muncul di sini.
                    </p>
                    <Link href={`/status/${order.code}`} className="btn-secondary mt-4 w-full !py-2.5 !text-sm">
                      Cek status titipan
                    </Link>
                  </div>
                ) : (
                  <div className="text-center">
                    <span className="grid mx-auto size-14 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                      <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m5 12 4.5 4.5L19 6.5" />
                      </svg>
                    </span>
                    <p className="mt-3 text-sm font-extrabold text-ink">
                      {order.paymentStatus === "DP" ? "DP sudah masuk" : "Pesanan sudah lunas"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {order.paymentStatus === "DP"
                        ? "Sisa pembayaran bisa dilunasi setelah semua barang berstatus Dibeli atau Dikirim."
                        : "Pesanan kamu selesai. Sampai jumpa di trip berikutnya!"}
                    </p>
                    <Link href={`/konfirmasi/${order.code}`} className="btn-primary mt-4 w-full !py-2.5 !text-sm">
                      Buka konfirmasi
                    </Link>
                    <Link href={`/status/${order.code}`} className="mt-2 block text-xs font-bold text-brand-700 hover:text-brand-800">
                      Pantau status titipan
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-line bg-white/70 px-4 py-3 text-[11px] leading-relaxed text-muted">
              Simpan kode <span className="font-extrabold text-ink">{order.code}</span> buat cek status.
              Bisa juga dibuka dari halaman konfirmasi setelah pembayaran.
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
