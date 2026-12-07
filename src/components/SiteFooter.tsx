"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/constants";
import { waLink } from "@/lib/format";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 border-t border-line bg-sand/60">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-600 text-white">
              <svg viewBox="0 0 24 24" className="size-4.5" fill="currentColor" aria-hidden="true">
                <path d="M3.6 11.2 20.4 4.4c.7-.3 1.4.4 1.1 1.1l-6.8 16.8c-.3.7-1.3.7-1.6 0l-2.5-6.2-6.2-2.5c-.7-.3-.7-1.3.2-1.6Z" />
              </svg>
            </span>
            <span className="text-lg font-extrabold">Titipin</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Jastip Jepang yang simpel dan transparan. Kamu pesan dari rumah, kami belanja
            langsung di toko, lalu kirim sampai ke alamatmu.
          </p>
          <a
            href={waLink(SITE.whatsapp, "Halo Titipin! Aku mau tanya-tanya soal jastip Jepang.")}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-800"
          >
            <svg viewBox="0 0 24 24" className="size-4.5" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.4 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.3s1 2.6 1.1 2.8c.1.2 2 3 4.8 4.2 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3Z" />
            </svg>
            WhatsApp {SITE.whatsapp}
          </a>
        </div>

        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink">Jelajahi</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li><Link className="hover:text-brand-700" href="/">Trip yang sedang buka</Link></li>
            <li><Link className="hover:text-brand-700" href="/katalog">Katalog barang</Link></li>
            <li><Link className="hover:text-brand-700" href="/titip">Form titip</Link></li>
            <li><Link className="hover:text-brand-700" href="/status">Cek status titipan</Link></li>
            <li><Link className="hover:text-brand-700" href="/admin">Panel admin</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink">Perlu diingat</h2>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted">
            <li>DP 50% saat pesan, sisanya dilunasi setelah barang dibeli.</li>
            <li>Harga sudah termasuk jasa titip dan mengikuti kurs mata uang trip.</li>
            <li>Pembayaran di situs ini masih simulasi untuk demo.</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col items-start justify-between gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Titipin. Dibuat sambil ngopi.</p>
          <p className="rounded-full bg-white px-3 py-1 font-semibold text-brand-700">
            Mode demo · pembayaran simulasi
          </p>
        </div>
      </div>
    </footer>
  );
}
