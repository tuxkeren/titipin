# Titipin

**Jastip Jepang, titip apa aja.** Demo aplikasi full-stack untuk bisnis jasa titip:
katalog produk, form pesanan, checkout DP simulasi, pelacakan status per item, dan
dashboard admin privat.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Live demo:** [custom-mtv-eggs-award.trycloudflare.com](https://custom-mtv-eggs-award.trycloudflare.com)  
**Admin panel:** [`/admin`](https://custom-mtv-eggs-award.trycloudflare.com/admin) — email & password diatur lewat environment variable, tidak disimpan di repo.

> Demo memakai Cloudflare Quick Tunnel + PostgreSQL lokal. URL aktif selama mesin demo
> menyala. Semua pembayaran adalah **simulasi**; tidak ada payment gateway sungguhan.

![Titipin — beranda](docs/screenshots/home.jpg)

## Fitur

### Halaman publik
- **Beranda** — trip yang sedang buka, tanggal belanja, deadline, dan cara titip.
- **Katalog** — produk dengan foto, toko, harga asing, dan harga Rupiah.
- **Form titip** — data pelanggan, pilih barang + qty, dan request khusus multi-baris.
- **Checkout** — total, DP 50%, QRIS / transfer bank / e-wallet, mock payment.
- **Konfirmasi** — kode pesanan, ringkasan, dan tombol WhatsApp ke admin.
- **Cek status** — progres 4 tahap per item, status DP/Lunas, dan pelunasan simulasi.

### Dashboard admin
- **Multi-trip** — buat trip dengan tujuan, tanggal, deadline, mata uang, kurs, dan markup.
- **Katalog per trip** — upload foto, harga mata uang asing, hitung harga Rupiah otomatis,
  override harga per item.
- **Ringkasan trip** — jumlah pesanan, omzet, modal, margin, DP terkumpul, sisa tagihan.
- **Order** — tabel pesanan + detail item, pembayaran, dan pelanggan.
- **Status satu klik** — Dicari / Ketemu / Dibeli / Dikirim; halaman publik langsung berubah.
- **Request khusus** — status sama seperti item katalog; harga diisi dari dashboard.
- **Pelanggan** — WhatsApp, riwayat pesanan, total belanja, dan sisa tagihan.
- **Reset data contoh** — membuat ulang 8 pelanggan + 15 pesanan contoh tanpa menghapus
  pesanan asli.

### Galeri

| Publik | Admin |
| --- | --- |
| ![Katalog](docs/screenshots/catalog.jpg) | ![Dashboard admin](docs/screenshots/admin.jpg) |
| ![Cek status](docs/screenshots/status.jpg) | ![Kelola pesanan](docs/screenshots/admin-order.jpg) |

<p align="center">
  <img src="docs/screenshots/mobile.jpg" alt="Tampilan mobile" width="280" />
</p>

## Rumus harga

```text
harga Rupiah = ceil(harga asing × kurs × (1 + markup) / 1000) × 1000
```

Override per item akan menggantikan hasil rumus di atas. Contoh trip Jepang:
JPY 980 × Rp 120 × 1,2 → **Rp 142.000**.

## Stack

- **Next.js 16** (App Router, Server Actions, standalone output)
- **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **PostgreSQL** dengan driver `pg` (tanpa ORM)
- Upload foto lokal + route `/api/uploads/[file]`
- Auth admin: cookie sesi HMAC, email + password dari env

## Menjalankan lokal

```bash
git clone https://github.com/tuxkeren/titipin.git
cd titipin
npm install
cp .env.example .env
# sesuaikan DATABASE_URL dan kredensial admin
npm run db:setup
npm run dev
```

Buka `http://localhost:3000`. Panel admin ada di `/admin`.

### Environment

| Variabel | Keterangan |
| --- | --- |
| `DATABASE_URL` | Connection string PostgreSQL |
| `ADMIN_EMAIL` | Email admin |
| `ADMIN_PASSWORD` | Password admin |
| `ADMIN_SESSION_SECRET` | Secret untuk cookie sesi admin |
| `UPLOAD_DIR` | Folder penyimpanan foto upload (default `./uploads`) |

### Kode demo

| Kode | Kondisi |
| --- | --- |
| `TTP-SMPL01` | Lunas, semua barang selesai |
| `TTP-SMPL03` | DP dibayar, masih Dicari/Ketemu |
| `TTP-SMPL13` | DP dibayar, semua barang Dibeli → siap uji “Lunasi sekarang” |

## Struktur proyek

```text
src/
  app/
    page.tsx                 # beranda
    katalog/                 # katalog publik
    titip/                   # form titip
    checkout/[code]/         # checkout + mock payment
    konfirmasi/[code]/       # konfirmasi + WhatsApp
    status/                  # cek status titipan
    admin/                   # dashboard privat
    api/                     # health check + upload
  components/                # UI publik & admin
  lib/                       # data, order, auth, currency, sample data
  data/sample.json           # data contoh 8 pelanggan + 15 pesanan
db/
  schema.sql                 # skema + migrasi idempoten
scripts/
  seed.mjs                   # seed non-destruktif
  backup.sh                  # backup harian
  deploy-local.sh            # build + restart service
```

## Deploy

```bash
npm run build
npm run db:setup
```

Build memakai `output: "standalone"`. Lihat [`DEPLOYMENT.md`](DEPLOYMENT.md) untuk
systemd, Cloudflare Tunnel, dan langkah pindah ke cloud/SuperComputer. Tersedia juga
`Dockerfile` dan `compose.yml`.

## Lisensi

[MIT](LICENSE) © 2026 Athailah

## Kredit

- Foto produk contoh dari [Pexels](https://www.pexels.com/license/) (bebas dipakai).
- Ilustrasi hero dan aset SVG dibuat khusus untuk demo ini.
- Dibangun dengan Next.js, Tailwind CSS, dan PostgreSQL.
