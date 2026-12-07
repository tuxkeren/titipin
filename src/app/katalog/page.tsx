import Link from "next/link";
import type { Metadata } from "next";
import { getOpenTrip, getProducts } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { KATEGORI } from "@/lib/constants";
import { formatTanggalRange, sisaHari } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog barang",
  description: "Daftar barang yang bisa dititip dari Jepang, lengkap dengan harga dalam Rupiah.",
};

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const kategori = params.kategori && KATEGORI.includes(params.kategori as (typeof KATEGORI)[number])
    ? params.kategori
    : "Semua";

  const trip = await getOpenTrip();
  const products = trip
    ? await getProducts({ tripId: trip.id, category: kategori, q: q })
    : [];

  const daysLeft = trip ? sisaHari(trip.orderDeadline) : 0;

  function categoryHref(category: string) {
    const search = new URLSearchParams();
    if (q) search.set("q", q);
    if (category !== "Semua") search.set("kategori", category);
    const suffix = search.toString();
    return suffix ? `/katalog?${suffix}` : "/katalog";
  }

  return (
    <div>
      <section className="border-b border-line bg-sand/60">
        <div className="container-page py-10 sm:py-14">
          <nav className="text-xs font-semibold text-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-700">Beranda</Link>
            <span className="mx-2">/</span>
            <span className="text-ink">Katalog</span>
          </nav>

          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Katalog trip {trip?.country ?? "Jepang"}</p>
              <h1 className="mt-2 max-w-2xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Pilih barang, sisanya kami urus.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                Semua harga di bawah sudah dalam Rupiah dan sudah termasuk jasa titip. Nggak
                nemu? Bisa request khusus kok.
              </p>
            </div>

            {trip ? (
              <div className="flex w-full max-w-md items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm lg:w-auto">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-xl" aria-hidden="true">🇯🇵</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-ink">
                    {trip.country}, {trip.city}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Belanja {formatTanggalRange(trip.shoppingStart, trip.shoppingEnd)}
                  </p>
                </div>
                <span className="ml-auto shrink-0 rounded-full bg-brand-600 px-3 py-1.5 text-[11px] font-extrabold text-white">
                  {daysLeft > 0 ? `${daysLeft} hari lagi` : "Tutup hari ini"}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="container-page py-8 sm:py-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <form action="/katalog" method="get" className="relative w-full lg:max-w-sm" role="search">
            {kategori !== "Semua" ? <input type="hidden" name="kategori" value={kategori} /> : null}
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Cari barang atau toko…"
              className="field !pl-11"
              aria-label="Cari barang"
            />
          </form>

          <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {KATEGORI.map((category) => {
              const active = category === kategori;
              return (
                <Link
                  key={category}
                  href={categoryHref(category)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                    active
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-line bg-white text-muted hover:border-brand-300 hover:text-brand-700"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  {category}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-xs font-semibold text-muted">
            {products.length > 0
              ? `Menampilkan ${products.length} barang${q ? ` untuk “${q}”` : ""}`
              : "Belum ada barang yang cocok"}
          </p>
          {(q || kategori !== "Semua") ? (
            <Link href="/katalog" className="text-xs font-bold text-brand-700 hover:text-brand-800">
              Reset filter
            </Link>
          ) : null}
        </div>

        {products.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <span className="text-4xl" aria-hidden="true">🔍</span>
            <h2 className="mt-4 text-lg font-extrabold text-ink">Barangnya belum ketemu</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              Coba kata kunci lain, atau titip lewat request khusus. Admin bakal cariin barangnya
              di Jepang.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link href="/katalog" className="btn-secondary !py-2.5 !text-sm">Lihat semua barang</Link>
              <Link href="/titip" className="btn-primary !py-2.5 !text-sm">Tulis request khusus</Link>
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-col items-start gap-4 rounded-3xl bg-ink px-6 py-7 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="text-lg font-extrabold">Masih ada barang lain yang kamu mau?</h2>
            <p className="mt-1 text-sm text-white/70">
              Tulis aja di form titip. Setiap request dicatat sebagai item terpisah, lengkap dengan statusnya.
            </p>
          </div>
          <Link href="/titip" className="rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-ink transition hover:bg-brand-100">
            Request barang
          </Link>
        </div>
      </section>
    </div>
  );
}
