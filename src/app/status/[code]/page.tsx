import Link from "next/link";
import type { Metadata } from "next";
import { getOrderByCode } from "@/lib/data";
import { CopyButton } from "@/components/CopyButton";
import { StatusTracker, PaymentBadge } from "@/components/StatusTracker";
import { MockPayment } from "@/components/MockPayment";
import { StatusSearch } from "@/components/StatusSearch";
import { formatRupiah, formatTanggalRange, formatTanggalWaktu, waLink } from "@/lib/format";
import { PAYMENT_META, SITE, STATUS_META } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Status ${decodeURIComponent(code)}` };
}

export default async function StatusDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code: rawCode } = await params;
  const code = decodeURIComponent(rawCode);
  const order = await getOrderByCode(code);

  if (!order) {
    return (
      <div className="container-page py-14 sm:py-20">
        <div className="mx-auto max-w-xl text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-50 text-3xl" aria-hidden="true">🕵️</span>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Kode <span className="font-mono text-brand-700">{code}</span> nggak ketemu
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Coba cek lagi huruf dan angkanya. Kode pesanan biasanya diawali TTP- dan terdiri dari
            6 karakter.
          </p>
          <div className="mt-7 rounded-3xl border border-line bg-white p-5 text-left shadow-sm">
            <StatusSearch initialCode={code.toUpperCase()} />
          </div>
          <Link href="/" className="mt-6 inline-block text-sm font-bold text-brand-700 hover:text-brand-800">
            Kembali ke beranda
          </Link>
        </div>
      </div>
    );
  }

  const message = `Halo ${SITE.name}! Aku mau tanya status titipan ${order.code} atas nama ${order.customerName}. Terima kasih!`;
  const openItems = order.items.filter((item) => item.status !== "DIBELI" && item.status !== "DIKIRIM").length;

  return (
    <div className="container-page py-8 sm:py-10">
      <nav className="text-xs font-semibold text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-700">Beranda</Link>
        <span className="mx-2">/</span>
        <Link href="/status" className="hover:text-brand-700">Cek status</Link>
        <span className="mx-2">/</span>
        <span className="font-mono text-ink">{order.code}</span>
      </nav>

      <section className="mt-5 overflow-hidden rounded-3xl border border-line bg-white shadow-[0_26px_50px_-42px_rgba(93,52,26,0.5)]">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono text-2xl font-extrabold tracking-wider text-ink">{order.code}</p>
              <CopyButton value={order.code} className="bg-brand-50 text-brand-700 hover:bg-brand-100" />
              <PaymentBadge status={order.paymentStatus} />
            </div>
            <p className="mt-2 text-sm text-muted">
              Titipan <span className="font-bold text-ink">{order.customerName}</span> · dibuat{" "}
              {formatTanggalWaktu(order.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={waLink(SITE.whatsapp, message)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs font-extrabold text-ink transition hover:border-brand-300 hover:bg-brand-50"
            >
              <svg viewBox="0 0 24 24" className="size-4 text-emerald-600" fill="currentColor" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z" />
              </svg>
              Tanya admin
            </a>
            <Link href="/status" className="rounded-full bg-sand px-4 py-2 text-xs font-extrabold text-ink transition hover:bg-brand-100">
              Cek kode lain
            </Link>
          </div>
        </div>

        <div className="border-t border-line bg-sand/40 px-5 py-4 sm:px-7">
          <div className="flex items-center justify-between gap-4 text-xs font-semibold">
            <span className="text-muted">
              Progres titipan · {order.items.length - openItems} dari {order.items.length} barang selesai
            </span>
            <span className="font-extrabold text-brand-700">{order.progressPercent}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white ring-1 ring-line">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all duration-700"
              style={{ width: `${order.progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_23rem] lg:items-start">
        <section className="space-y-3">
          <div className="flex items-end justify-between gap-4 px-1">
            <h2 className="text-lg font-extrabold text-ink">Status tiap barang</h2>
            <span className="text-[11px] font-semibold text-muted">{order.items.length} item</span>
          </div>

          {order.items.map((item) => (
            <article key={item.id} className="card overflow-hidden">
              <div className="flex items-start gap-3 p-4 sm:gap-4 sm:p-5">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-sand sm:size-20">
                  {item.image ? (
                    <img src={item.image} alt="" width={120} height={120} loading="lazy" className="size-full object-cover" />
                  ) : (
                    <span className="grid size-full place-items-center text-2xl" aria-hidden="true">📝</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold leading-snug text-ink sm:text-[15px]">{item.name}</h3>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {item.isCustom ? "Request khusus" : item.store} · {item.qty} ×{" "}
                        {item.priceSet ? formatRupiah(item.unitPriceIdr) : "harga menyusul"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-extrabold text-brand-700">
                      {STATUS_META[item.status].label}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-muted">
                    {STATUS_META[item.status].description}
                  </p>

                  {!item.priceSet ? (
                    <p className="mt-2 inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">
                      Harga request menunggu admin
                    </p>
                  ) : null}

                  <div className="mt-4 rounded-xl bg-sand/50 px-3 py-3">
                    <StatusTracker status={item.status} compact />
                  </div>
                </div>
              </div>
            </article>
          ))}

          <div className="rounded-2xl border border-line bg-white/70 px-4 py-3 text-[11px] leading-relaxed text-muted">
            Status diperbarui manual oleh admin setelah barang dicek di toko. Kalau ada yang
            perlu ditanyakan, langsung chat admin aja.
          </div>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="card overflow-hidden">
            <div className="border-b border-line bg-sand/60 px-5 py-4">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">Pembayaran</p>
              <div className="mt-2">
                <PaymentBadge status={order.paymentStatus} />
              </div>
            </div>

            <dl className="space-y-2 px-5 py-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Total pesanan</dt>
                <dd className="font-bold text-ink">{formatRupiah(order.total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">DP 50%</dt>
                <dd className="font-bold text-ink">{formatRupiah(order.dpDue)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Sudah dibayar</dt>
                <dd className="font-bold text-emerald-600">{formatRupiah(order.dpPaid + order.lunasPaid)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2">
                <dt className="font-extrabold text-ink">Sisa tagihan</dt>
                <dd className="text-lg font-extrabold text-brand-700">{formatRupiah(order.remaining)}</dd>
              </div>
            </dl>

            <div className="px-5 pb-5">
              {order.paymentStatus === "LUNAS" ? (
                <div className="rounded-2xl bg-emerald-50 px-4 py-4 text-center ring-1 ring-emerald-200">
                  <p className="text-2xl" aria-hidden="true">🎉</p>
                  <p className="mt-1 text-sm font-extrabold text-emerald-800">Pesanan sudah lunas</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-emerald-700">
                    Nggak ada tagihan lagi. Tinggal tunggu barangnya sampai ya.
                  </p>
                </div>
              ) : order.allBought ? (
                order.canFinalize ? (
                  <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
                    <p className="text-xs font-extrabold text-brand-800">Semua barang sudah dibeli!</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-brand-900/70">
                      Sisa tagihan kamu {formatRupiah(order.remaining)}. Lunasi sekarang pakai
                      simulasi pembayaran yang sama.
                    </p>
                    <div className="mt-3">
                      <MockPayment
                        code={order.code}
                        kind="LUNAS"
                        amount={order.remaining}
                        continueHref={`/status/${order.code}?lunas=1`}
                        continueLabel="Kembali ke status"
                        ctaLabel="Lunasi sekarang"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-brand-50 px-4 py-3">
                    <p className="text-xs font-extrabold text-brand-800">Semua barang sudah dibeli</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-brand-900/70">
                      Tapi masih ada harga request khusus yang belum diisi admin. Pelunasan
                      terbuka otomatis setelah harganya lengkap.
                    </p>
                  </div>
                )
              ) : order.paymentStatus === "BELUM" ? (
                <div className="rounded-2xl bg-amber-50 px-4 py-3 ring-1 ring-amber-200">
                  <p className="text-xs font-extrabold text-amber-900">DP belum dibayar</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-amber-900/75">
                    Bayar DP dulu biar admin bisa mulai cari barangnya.
                  </p>
                  <Link href={`/checkout/${order.code}`} className="btn-primary mt-3 w-full !py-2.5 !text-xs">
                    Bayar DP sekarang
                  </Link>
                </div>
              ) : (
                <div className="rounded-2xl bg-sand px-4 py-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-ink">
                    <svg viewBox="0 0 24 24" className="size-4 text-brand-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                    Sabar dikit ya
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    {openItems === 0 && !order.priceComplete
                      ? "Semua barang sudah dibeli. Tinggal menunggu admin mengisi harga request khusus, lalu pelunasan bisa dilakukan."
                      : `Pelunasan terbuka setelah semua barang berstatus Dibeli atau Dikirim. Sekarang masih ada ${openItems} barang yang diproses.`}
                  </p>
                </div>
              )}
            </div>
          </div>

          {order.payments.length > 0 ? (
            <div className="card p-5">
              <h2 className="text-sm font-extrabold text-ink">Riwayat pembayaran</h2>
              <ul className="mt-3 space-y-2.5">
                {order.payments.map((payment) => (
                  <li key={payment.id} className="flex items-start justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-ink">
                        {payment.kind === "DP" ? "DP 50%" : "Pelunasan"} · {PAYMENT_META[payment.method].label}
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted">{formatTanggalWaktu(payment.paidAt)}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-muted">{payment.reference}</p>
                    </div>
                    <span className="shrink-0 font-extrabold text-emerald-600">{formatRupiah(payment.amount)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-line pt-2.5 text-[10px] leading-relaxed text-muted">
                Transaksi simulasi. Tidak ada dana sungguhan yang berpindah.
              </p>
            </div>
          ) : null}

          <div className="rounded-2xl border border-line bg-white/70 p-4 text-[11px] leading-relaxed text-muted">
            <p className="font-extrabold text-ink">Info trip</p>
            <p className="mt-1">
              {order.trip.country} · belanja {formatTanggalRange(order.trip.shoppingStart, order.trip.shoppingEnd)}
            </p>
            <p className="mt-1">Dikirim ke: {order.address}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
