"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/status", label: "Cek status" },
  { href: "/#cara-titip", label: "Cara titip" },
];

function LogoMark() {
  return (
    <span className="grid size-10 place-items-center rounded-2xl bg-brand-600 text-white shadow-[0_10px_20px_-10px_rgba(217,74,21,0.8)]">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
        <path
          d="M3.6 11.2 20.4 4.4c.7-.3 1.4.4 1.1 1.1l-6.8 16.8c-.3.7-1.3.7-1.6 0l-2.5-6.2-6.2-2.5c-.7-.3-.7-1.3.2-1.6Z"
          fill="currentColor"
        />
        <path d="m10.8 15.9 5.4-5.4" stroke="#D94A15" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isAdminArea = pathname?.startsWith("/admin");
  if (isAdminArea) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-cream/85 backdrop-blur-xl">
      <div className="container-page flex h-18 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Titipin, kembali ke beranda">
          <LogoMark />
          <span className="leading-none">
            <span className="block text-lg font-extrabold tracking-tight text-ink">Titipin</span>
            <span className="mt-1 block text-[11px] font-semibold text-muted">jastip Jepang</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                  ? false
                  : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-muted hover:bg-sand hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/status" className="btn-secondary !px-4 !py-2.5 !text-sm">
            Lacak titipan
          </Link>
          <Link href="/titip" className="btn-primary !px-5 !py-2.5 !text-sm">
            Titip sekarang
          </Link>
        </div>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-2xl border border-line bg-white text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? (
              <>
                <path d="m6 6 12 12" />
                <path d="M18 6 6 18" />
              </>
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </svg>
        </button>
      </div>

      {open ? (
        <div id="menu-mobile" className="border-t border-line bg-cream lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Navigasi mobile">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-base font-semibold text-ink hover:bg-sand"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/titip" onClick={() => setOpen(false)} className="btn-primary mt-2 w-full">
              Titip sekarang
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
