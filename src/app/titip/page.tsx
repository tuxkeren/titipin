import Link from "next/link";
import type { Metadata } from "next";
import { getOpenTrip, getProducts } from "@/lib/data";
import { TitipForm } from "@/components/TitipForm";
import { formatTanggalWaktu, sisaHari } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Form titip",
  description: "Isi data pengiriman, pilih barang, dan titip request khusus dari Jepang.",
};

export default async function TitipPage({
  searchParams,
}: {
  searchParams: Promise<{ p?: string }>;
}) {
  const [{ p }, trip] = await Promise.all([searchParams, getOpenTrip()]);
  const products = trip ? await getProducts({ tripId: trip.id }) : [];

  if (!trip) {
    return (
      <div className="container-page flex flex-col items-center py-24 text-center">
        <span className="text-5xl" aria-hidden="true">🧳</span>
        <h1 className="mt-5 text-2xl font-extrabold text-ink">Trip berikutnya belum dibuka</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
          Lagi nggak ada trip yang menerima titipan. Pantau Instagram kami atau cek lagi nanti ya.
        </p>
        <Link href="/" className="btn-primary mt-6">Kembali ke beranda</Link>
      </div>
    );
  }

  const daysLeft = sisaHari(trip.orderDeadline);

  return (
    <div>
      <section className="border-b border-line bg-sand/60">
        <div className="container-page py-9 sm:py-12">
          <nav className="text-xs font-semibold text-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-700">Beranda</Link>
            <span className="mx-2">/</span>
            <Link href="/katalog" className="hover:text-brand-700">Katalog</Link>
            <span className="mx-2">/</span>
            <span className="text-ink">Form titip</span>
          </nav>

          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Form titip · {trip.country}</p>
              <h1 className="mt-2 max-w-2xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Titip apa hari ini?
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                Isi data kamu, pilih barang dari katalog, dan tulis request kalau ada yang belum
                ada. Setelah itu lanjut bayar DP 50%.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-lg" aria-hidden="true">⏳</span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Pesanan ditutup</p>
                <p className="text-sm font-extrabold text-ink">{formatTanggalWaktu(trip.orderDeadline)}</p>
                <p className="text-[11px] font-semibold text-brand-700">
                  {daysLeft > 0 ? `Sisa ${daysLeft} hari` : "Hari terakhir!"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-8 sm:py-10">
        <TitipForm trip={trip} products={products} initialProductId={p} />
      </section>
    </div>
  );
}
