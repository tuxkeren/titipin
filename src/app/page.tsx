import Link from "next/link";
import { getOpenTrip, getProducts } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { formatTanggalRange, formatTanggalWaktu, sisaHari } from "@/lib/format";
import { formatRate } from "@/lib/currency";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

const CARA_TITIP = [
  {
    step: "01",
    title: "Pilih barangnya",
    desc: "Jelajahi katalog atau tulis request khusus kalau barangnya belum ada di daftar.",
    icon: (
      <path d="M4 7h16l-1.5 12.5A2 2 0 0 1 16.5 21h-9a2 2 0 0 1-2-1.5L4 7Zm4 0V5a4 4 0 0 1 8 0v2" />
    ),
  },
  {
    step: "02",
    title: "Isi data & bayar DP",
    desc: "Lengkapi nama, WhatsApp, dan alamat. Bayar DP 50% lewat QRIS, transfer bank, atau e-wallet.",
    icon: <path d="M3 10h18M5 6h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm2 10h4" />,
  },
  {
    step: "03",
    title: "Pantau sampai dikirim",
    desc: "Cek status tiap barang dari Dicari sampai Dikirim. Pelunasan baru dibuka setelah semua dibeli.",
    icon: <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0M17 8h5m-2.5-2.5v5" />,
  },
];

export default async function HomePage() {
  const trip = await getOpenTrip();
  const products = trip ? await getProducts({ tripId: trip.id }) : [];
  const featured = products.slice(0, 4);
  const daysLeft = trip ? sisaHari(trip.orderDeadline) : 0;

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative">
        <div
          className="pointer-events-none absolute -right-32 -top-40 size-[26rem] rounded-full bg-brand-100/70 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-40 top-72 size-[22rem] rounded-full bg-amber-100/60 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-page relative grid items-center gap-12 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24 lg:pt-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-xs font-bold text-brand-700 shadow-sm">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-500 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-600" />
              </span>
              {trip ? `Trip ${trip.country} sedang buka` : "Trip berikutnya segera dibuka"}
            </span>

            <h1 className="mt-5 max-w-xl text-[2.6rem] font-extrabold leading-[1.08] tracking-tight text-ink sm:text-6xl">
              Titip barang dari Jepang,{" "}
              <span className="relative whitespace-nowrap text-brand-600">
                tanpa ribet
                <svg
                  viewBox="0 0 240 14"
                  className="absolute -bottom-1.5 left-0 w-full text-brand-300"
                  fill="none"
                  aria-hidden="true"
                  preserveAspectRatio="none"
                >
                  <path d="M3 10c54-7 160-8 234-3" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
              Kamu pilih barangnya, kami yang belanja langsung di toko. Harga sudah termasuk
              jasa titip, status pesanan bisa dicek kapan aja, dan cukup bayar DP 50% di awal.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/katalog" className="btn-primary">
                Lihat katalog
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </Link>
              <Link href="/status" className="btn-secondary">
                Cek status titipan
              </Link>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-3 gap-5 border-t border-line pt-6">
              {[
                { value: "50%", label: "DP di awal" },
                { value: "4 tahap", label: "Update status" },
                { value: "Tanpa", label: "Biaya tersembunyi" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{stat.value}</dt>
                  <dd className="mt-0.5 text-[11px] font-semibold text-muted sm:text-xs">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Trip card */}
          <div className="relative mx-auto w-full max-w-md animate-fade-up lg:max-w-none">
            <div className="absolute -right-3 -top-3 size-24 rounded-full border-[10px] border-brand-200/60" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-white shadow-[0_40px_80px_-50px_rgba(93,52,26,0.55)]">
              <div className="relative">
                <img
                  src="/images/hero-japan.svg"
                  alt="Ilustrasi perlengkapan belanja dari Jepang"
                  width={1200}
                  height={900}
                  className="h-52 w-full object-cover sm:h-60"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/60 to-transparent" />
                <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-extrabold text-ink shadow-sm backdrop-blur">
                  <span aria-hidden="true">🇯🇵</span> {trip?.country ?? "Jepang"}
                </span>
                {trip ? (
                  <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm">
                    {daysLeft > 0 ? `${daysLeft} hari lagi` : "Tutup hari ini"}
                  </span>
                ) : null}
              </div>

              <div className="relative px-5 pb-6 sm:px-7">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="eyebrow">Trip yang sedang buka</p>
                    <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[1.7rem]">
                      {trip ? `${trip.country}, ${trip.city}` : "Belum ada trip terbuka"}
                    </h2>
                  </div>
                  <span className="animate-float text-4xl" aria-hidden="true">🧳</span>
                </div>

                {trip ? (
                  <>
                    <div className="mt-5 grid gap-3 rounded-2xl bg-sand/70 p-4 sm:grid-cols-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Tanggal belanja</p>
                        <p className="mt-1 text-sm font-extrabold text-ink">
                          {formatTanggalRange(trip.shoppingStart, trip.shoppingEnd)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Tutup pesanan</p>
                        <p className="mt-1 text-sm font-extrabold text-ink">
                          {formatTanggalWaktu(trip.orderDeadline)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-brand-200 bg-brand-50/60 px-4 py-3">
                      <div className="text-xs leading-relaxed text-muted">
                        <span className="font-bold text-ink">
                          Kurs 1 {trip.currency} = Rp {formatRate(trip.exchangeRate)}
                        </span>
                        <br />
                        Jasa titip {trip.markupPercent}% sudah termasuk harga
                      </div>
                      <Link
                        href="/katalog"
                        className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-brand-700 shadow-sm transition hover:bg-brand-600 hover:text-white"
                      >
                        Belanja
                      </Link>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-muted">
                      <svg viewBox="0 0 24 24" className="size-4 text-brand-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" />
                      </svg>
                      Pesanan ditutup {daysLeft > 0 ? `${daysLeft} hari lagi` : "hari ini"} — jangan sampai kelewatan.
                    </div>
                  </>
                ) : (
                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    Lagi nggak ada trip yang buka. Follow Instagram {SITE.instagram} biar dapat
                    info trip berikutnya duluan.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CARA TITIP */}
      <section id="cara-titip" className="scroll-mt-24 border-y border-line bg-sand/50 py-16 sm:py-20">
        <div className="container-page">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Cara titip</p>
              <h2 className="mt-2 max-w-xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Tiga langkah, titipan kamu berangkat.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Nggak perlu chat bolak-balik buat nyatet pesanan. Semua tercatat rapi dan bisa
              kamu pantau sendiri.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {CARA_TITIP.map((item) => (
              <div
                key={item.step}
                className="group relative rounded-3xl border border-line bg-white p-6 transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_24px_40px_-32px_rgba(93,52,26,0.5)]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {item.icon}
                    </svg>
                  </span>
                  <span className="text-3xl font-extrabold tracking-tight text-brand-100 transition-colors group-hover:text-brand-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-extrabold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUK */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Lagi sering dititip</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Barang favorit dari Jepang
              </h2>
            </div>
            <Link href="/katalog" className="btn-secondary !py-2.5 !text-sm">
              Lihat semua
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} featured={index === 0} />
            ))}
          </div>

          <div className="mt-6 flex flex-col items-start gap-4 rounded-3xl border border-dashed border-brand-200 bg-brand-50/60 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-2xl shadow-sm" aria-hidden="true">🛍️</span>
              <div>
                <h3 className="text-base font-extrabold text-ink">Barangnya nggak ada di katalog?</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Tulis aja request-nya di form titip. Nanti admin cariin dan kasih harga sebelum dibelikan.
                </p>
              </div>
            </div>
            <Link href="/titip" className="btn-primary shrink-0 !py-2.5 !text-sm">
              Titip request khusus
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-600 px-6 py-10 text-white sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full border-[26px] border-white/10" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-24 right-40 size-52 rounded-full bg-brand-500/60 blur-2xl" aria-hidden="true" />
            <span className="pointer-events-none absolute right-10 top-10 hidden text-7xl opacity-30 sm:block" aria-hidden="true">✈️</span>
            <div className="relative max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-100">Siap nitip?</p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Pesanan kamu cuma butuh 2 menit sampai tercatat.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-brand-50/90 sm:text-base">
                Pilih barang, isi data pengiriman, bayar DP 50%, lalu pantau statusnya. Gampang,
                kan?
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/titip" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-extrabold text-brand-700 transition hover:bg-brand-50">
                  Mulai titip sekarang
                </Link>
                <Link href="/status" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-extrabold text-white transition hover:bg-white/10">
                  Sudah pesan? Cek status
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
