import Link from "next/link";
import type { Metadata } from "next";
import { StatusSearch } from "@/components/StatusSearch";

export const metadata: Metadata = {
  title: "Cek status titipan",
  description: "Masukkan kode pesanan untuk melihat status tiap barang dan status pembayaran.",
};

export default function StatusPage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-line bg-sand/60">
        <div className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-brand-100/60 blur-3xl" aria-hidden="true" />
        <div className="container-page relative py-12 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-line" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 8 12 3 3 8v8l9 5 9-5Z" />
                <path d="m3 8 9 5 9-5M12 13v8" />
                <path d="M7.5 10.5v5.2l2 .9" />
              </svg>
            </span>
            <p className="eyebrow mt-5">Lacak titipan</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Barangmu lagi di mana, ya?
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
              Masukkan kode pesanan yang kamu dapat setelah checkout. Kami tunjukkan status
              tiap barang dan sisa pembayarannya.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-xl rounded-3xl border border-line bg-white p-5 shadow-[0_24px_50px_-40px_rgba(93,52,26,0.5)] sm:p-7">
            <StatusSearch />
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
          {[
            { icon: "🔎", title: "Status per barang", desc: "Lihat progres tiap item dari Dicari sampai Dikirim." },
            { icon: "💳", title: "Status pembayaran", desc: "Tahu kapan DP sudah masuk dan berapa sisa tagihannya." },
            { icon: "📦", title: "Lunasi di akhir", desc: "Tombol pelunasan terbuka setelah semua barang dibeli." },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-line bg-white p-5">
              <span className="text-2xl" aria-hidden="true">{item.icon}</span>
              <h2 className="mt-3 text-sm font-extrabold text-ink">{item.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">{item.desc}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted">
          Kode hilang?{" "}
          <Link href="/" className="font-bold text-brand-700 hover:text-brand-800">Kembali ke beranda</Link>{" "}
          atau chat admin lewat WhatsApp.
        </p>
      </section>
    </div>
  );
}
