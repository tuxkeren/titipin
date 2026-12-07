import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-brand-50 text-4xl" aria-hidden="true">
        🧭
      </span>
      <p className="eyebrow mt-6">Halaman nggak ketemu</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink">Nyasar, kayaknya.</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        Halaman yang kamu cari sudah nggak ada atau alamatnya salah ketik. Yuk balik ke jalur
        yang benar.
      </p>
      <div className="mt-7 flex flex-col gap-2 sm:flex-row">
        <Link href="/" className="btn-primary">Balik ke beranda</Link>
        <Link href="/katalog" className="btn-secondary">Lihat katalog</Link>
        <Link href="/status" className="btn-secondary">Cek status titipan</Link>
      </div>
    </div>
  );
}
