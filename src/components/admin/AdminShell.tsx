import Link from "next/link";
import type { ReactNode } from "react";
import { adminLogoutAction } from "@/app/actions";
import { ResetSampleButton } from "@/components/admin/ResetSampleButton";
import { TripSwitcher } from "@/components/admin/TripSwitcher";

type TripOption = { id: number; country: string; city: string; currency: string; isOpen: boolean };
type AdminTab = "ringkasan" | "katalog" | "pelanggan" | "trip";

export function AdminShell({
  title,
  subtitle,
  trips,
  tripId,
  basePath,
  active,
  email,
  sampleCount,
  children,
}: {
  title: string;
  subtitle?: string;
  trips: TripOption[];
  tripId: number | null;
  basePath: string;
  active: AdminTab;
  email: string;
  sampleCount: number;
  children: ReactNode;
}) {
  const tabClass = (tab: AdminTab) =>
    `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
      active === tab
        ? "bg-brand-600 text-white shadow-sm"
        : "bg-white text-muted ring-1 ring-line hover:text-brand-700 hover:ring-brand-200"
    }`;

  return (
    <div className="min-h-dvh bg-[#fbf7f2]">
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-ink text-white">
              <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
            </span>
            <span className="leading-none">
              <span className="block text-sm font-extrabold tracking-tight text-ink">Panel Admin</span>
              <span className="mt-1 block text-[10px] font-bold text-muted">Titipin · {email}</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-extrabold text-brand-700 ring-1 ring-brand-200 sm:inline-flex">
              <span aria-hidden="true">✨</span>
              Data contoh
              {sampleCount > 0 ? (
                <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] text-brand-700">{sampleCount}</span>
              ) : null}
            </span>
            <div className="hidden sm:block">
              <ResetSampleButton />
            </div>
            <Link
              href="/"
              className="hidden rounded-full px-3 py-1.5 text-[11px] font-extrabold text-muted transition hover:bg-sand hover:text-ink md:inline-flex"
            >
              Lihat toko
            </Link>
            <form action={adminLogoutAction}>
              <button
                type="submit"
                className="rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-extrabold text-ink transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="container-page py-7 sm:py-9">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">Dashboard jastip</p>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
            {subtitle ? <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{subtitle}</p> : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {trips.length > 0 && tripId ? (
              <TripSwitcher trips={trips} currentId={tripId} basePath={basePath} />
            ) : null}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-extrabold text-emerald-700 ring-1 ring-emerald-200 sm:hidden">
              ✨ Data contoh
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-line pb-4">
          <Link href={tripId ? `/admin?trip=${tripId}` : "/admin"} className={tabClass("ringkasan")}>
            Ringkasan
          </Link>
          <Link href={tripId ? `/admin/katalog?trip=${tripId}` : "/admin/katalog"} className={tabClass("katalog")}>
            Katalog
          </Link>
          <Link href="/admin/pelanggan" className={tabClass("pelanggan")}>
            Pelanggan
          </Link>
          <Link href="/admin/trips" className={tabClass("trip")}>
            Trip
          </Link>
          <span className="ml-auto text-[11px] font-semibold text-muted">
            {sampleCount} pesanan contoh aktif
          </span>
        </div>

        <div className="mt-6">{children}</div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-line pt-4 text-[11px] text-muted sm:flex-row sm:items-center">
          <div className="sm:hidden">
            <ResetSampleButton />
          </div>
          <p>
            Mode demo · pembayaran simulasi. Data asli tidak tersentuh oleh tombol reset.
          </p>
          <p className="font-semibold">Admin panel · akses khusus pemilik</p>
        </div>
      </div>
    </div>
  );
}
