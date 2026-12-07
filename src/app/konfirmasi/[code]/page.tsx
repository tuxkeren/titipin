import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getOrderByCode } from "@/lib/data";
import { CopyButton } from "@/components/CopyButton";
import { PaymentBadge } from "@/components/StatusTracker";
import { formatRupiah, formatTanggalRange, formatWhatsapp, waLink } from "@/lib/format";
import { formatRate } from "@/lib/currency";
import { SITE, STATUS_META } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Konfirmasi ${decodeURIComponent(code)}` };
}

export default async function KonfirmasiPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ baru?: string }>;
}) {
  const [{ code }, { baru }] = await Promise.all([params, searchParams]);
  const order = await getOrderByCode(decodeURIComponent(code));
  if (!order) notFound();

  const message = [
    `Halo ${SITE.name}! Aku mau konfirmasi titipan dengan kode ${order.code}.`,
    `Nama: ${order.customerName}`,
    `Total: ${formatRupiah(order.total)}`,
    `Status: ${order.paymentStatus === "LUNAS" ? "Lunas" : order.paymentStatus === "DP" ? "DP sudah dibayar" : "Belum bayar DP"}`,
    "Mohon dibantu cek ya. Terima kasih!",
  ].join("\n");

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-600 shadow-[0_14px_30px_-18px_rgba(5,150,105,0.8)]">
            <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 12 4.5 4.5L19 6.5" />
            </svg>
          </span>
          <p className="eyebrow mt-5">Konfirmasi</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {baru ? "Titipan kamu sudah dicatat!" : "Ini rangkuman titipanmu"}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            {order.paymentStatus === "LUNAS"
              ? "Pesanan sudah lunas. Tinggal tunggu barangnya sampai di rumah."
              : order.paymentStatus === "DP"
                ? "DP sudah dibayar. Admin mulai cari barangnya, statusnya bisa kamu pantau kapan aja."
                : "Pesanan tersimpan, tapi DP belum dibayar. Selesaikan DP dulu biar admin bisa mulai belanja."}
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-3xl border border-line bg-white shadow-[0_30px_60px_-45px_rgba(93,52,26,0.5)]">
          <div className="border-b border-dashed border-line px-5 py-5 text-center sm:px-7">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-muted">Kode pesanan</p>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
              <p className="font-mono text-2xl font-extrabold tracking-wider text-ink sm:text-3xl">{order.code}</p>
              <CopyButton value={order.code} className="bg-brand-50 text-brand-700 hover:bg-brand-100" />
            </div>
            <p className="mt-2 text-[11px] text-muted">Simpan kode ini buat cek status titipan.</p>
          </div>

          <div className="px-5 py-5 sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <PaymentBadge status={order.paymentStatus} />
              <p className="text-[11px] font-semibold text-muted">
                {order.paymentStatus === "BELUM"
                  ? `DP yang harus dibayar ${formatRupiah(order.dpDue)}`
                  : `DP dibayar ${formatRupiah(order.dpPaid)}`}
              </p>
            </div>

            <ul className="mt-4 space-y-3">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                    {item.image ? (
                      <img src={item.image} alt="" width={96} height={96} loading="lazy" className="size-full object-cover" />
                    ) : (
                      <span className="grid size-full place-items-center text-base" aria-hidden="true">📝</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold leading-snug text-ink">{item.name}</p>
                    <p className="text-[11px] text-muted">
                      {item.qty} × {item.priceSet ? formatRupiah(item.unitPriceIdr) : "harga menyusul"} ·{" "}
                      {STATUS_META[item.status].label}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-ink">
                    {item.priceSet ? formatRupiah(item.unitPriceIdr * item.qty) : "—"}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2 border-t border-dashed border-line pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Total barang</dt>
                <dd className="font-bold text-ink">{formatRupiah(order.total)}</dd>
              </div>
              {order.dpPaid > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-muted">DP dibayar</dt>
                  <dd className="font-bold text-emerald-600">−{formatRupiah(order.dpPaid)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-line pt-2">
                <dt className="font-extrabold text-ink">{order.paymentStatus === "LUNAS" ? "Total dibayar" : "Sisa tagihan"}</dt>
                <dd className="text-lg font-extrabold text-brand-700">
                  {formatRupiah(order.paymentStatus === "LUNAS" ? order.total : order.remaining)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 rounded-2xl bg-sand/70 px-4 py-3 text-xs leading-relaxed text-muted">
              <p className="font-extrabold text-ink">Dikirim ke</p>
              <p className="mt-1">{order.customerName} · {formatWhatsapp(order.whatsapp)}</p>
              <p>{order.address}</p>
            </div>

            <div className="mt-3 rounded-2xl border border-line px-4 py-3 text-xs leading-relaxed text-muted">
              <p className="font-extrabold text-ink">Trip {order.trip.country}</p>
              <p className="mt-1">
                Belanja {formatTanggalRange(order.trip.shoppingStart, order.trip.shoppingEnd)} · kurs
                {order.trip.currency} 1 = Rp {formatRate(order.trip.exchangeRate)} · jasa titip {order.trip.markupPercent}%
              </p>
            </div>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
              Mode demo: pembayaran simulasi. Status pembayaran di atas tidak melibatkan uang sungguhan.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <a
            href={waLink(SITE.whatsapp, message)}
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
          >
            <svg viewBox="0 0 24 24" className="size-4.5" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.4 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.3s1 2.6 1.1 2.8c.1.2 2 3 4.8 4.2 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3Z" />
            </svg>
            Chat admin via WhatsApp
          </a>
          <Link href={`/status/${order.code}`} className="btn-secondary">
            Cek status titipan
          </Link>
        </div>

        {order.paymentStatus === "BELUM" ? (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs font-semibold text-amber-900">
            DP belum dibayar.{" "}
            <Link href={`/checkout/${order.code}`} className="font-extrabold underline underline-offset-2">
              Selesaikan pembayaran DP sekarang
            </Link>
          </div>
        ) : null}

        <p className="mt-6 text-center text-xs text-muted">
          Butuh bantuan?{" "}
          <Link href="/status" className="font-bold text-brand-700 hover:text-brand-800">Lacak pesanan</Link>{" "}
          atau balas lewat WhatsApp.
        </p>
      </div>
    </div>
  );
}
