# Titipin — Jastip Jepang

Aplikasi web full-stack untuk jastip (jasa titip): trip multi-negara, katalog, pesanan,
pembayaran DP simulasi, pelacakan status, dan dashboard admin privat.

Semua teks UI berbahasa Indonesia. Pembayaran **simulasi** — tidak ada payment gateway
sungguhan yang terhubung.

## Fitur publik

- **Beranda** — trip yang sedang buka (tujuan, tanggal belanja, deadline).
- **Katalog** — barang milik trip aktif, harga asing + Rupiah, pencarian, filter kategori.
- **Form titip** — data pelanggan, pilih barang + jumlah, request khusus multi-baris.
- **Checkout** — total, DP 50%, QRIS / transfer bank / e-wallet, mock payment.
- **Konfirmasi** — kode pesanan, ringkasan, tombol WhatsApp ke `6281200000000`.
- **Cek status** — status 4 tahap tiap item, DP dibayar/Lunas, pelunasan simulasi.

## Dashboard admin

Akses lewat `/admin` dengan **email + password** (bukan PIN).

- **Trip** — buat trip baru: negara, kota, tanggal belanja, deadline, mata uang
  (JPY/KRW/SGD/THB/USD + kode lain), kurs Rupiah, markup default.
- **Katalog** — tambah barang dengan upload foto/URL, harga mata uang trip, hitung
  harga Rupiah otomatis, dan override manual per item.
- **Ringkasan trip** — jumlah pesanan, omzet, modal, margin, DP terkumpul, sisa tagihan.
- **Order** — tabel semua pesanan + detail item, pembayaran, dan pelanggan.
- **Status per item** — tombol satu klik: Dicari / Ketemu / Dibeli / Dikirim.
  Halaman publik langsung ikut berubah.
- **Request khusus** — status sama seperti item katalog; harganya diisi dari dashboard.
- **Pelanggan** — nomor WhatsApp, riwayat pesanan, total belanja, sisa tagihan.
- **Reset data contoh** — membuat ulang 8 pelanggan + 15 pesanan contoh. Pesanan asli
  (non-contoh) tidak dihapus.

## Stack

- Next.js 16 (App Router, Server Actions) + React 19 + TypeScript
- Tailwind CSS 4
- PostgreSQL (driver `pg`, tanpa ORM)
- Upload foto disimpan di folder `uploads/` dan disajikan lewat `/api/uploads/...`
- Foto produk contoh dari [Pexels](https://www.pexels.com/license/) (bebas dipakai), sudah dipangkas dan diseragamkan. Ilustrasi SVG lama tetap tersimpan sebagai aset cadangan.

## Menjalankan lokal

```bash
npm install
cp .env.example .env
# sesuaikan DATABASE_URL + kredensial admin
npm run db:setup
npm run dev
```

Buka http://localhost:3000, panel admin di `/admin`.

### Environment

| Variabel | Keterangan |
| --- | --- |
| `DATABASE_URL` | Connection string PostgreSQL |
| `ADMIN_EMAIL` | Email admin (default `admin@titipin.id`) |
| `ADMIN_PASSWORD` | Password admin |
| `ADMIN_SESSION_SECRET` | Secret untuk cookie sesi admin |
| `UPLOAD_DIR` | Folder penyimpanan foto upload (default `./uploads`) |

### Kode demo

| Kode | Kondisi |
| --- | --- |
| `TTP-SMPL01` | Lunas, semua barang selesai |
| `TTP-SMPL03` | DP dibayar, status masih Dicari/Ketemu |
| `TTP-SMPL13` | DP dibayar, semua barang Dibeli → siap uji “Lunasi sekarang” |
| `TTP-DEMO1` | Data lama, tetap dipertahankan |

## Rumus harga

```
harga Rupiah = ceil(harga asing × kurs × (1 + markup) / 1000) × 1000
```

Override per item akan menggantikan hasil rumus di atas.

## Produksi

```bash
npm run build
npm run db:setup
```

Build memakai `output: "standalone"`:

```bash
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
DATABASE_URL=... ADMIN_EMAIL=... ADMIN_PASSWORD=... ADMIN_SESSION_SECRET=... \
  PORT=3010 node .next/standalone/server.js
```

Health check: `GET /api/health`.

### Deploy di SuperComputer

1. Buat PostgreSQL managed, salin connection string.
2. Set env `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`,
   `UPLOAD_DIR`.
3. `npm ci && npm run build`
4. `npm run db:setup` sekali untuk tabel + data contoh.
5. Start `node .next/standalone/server.js` pada port yang diekspos.
6. Pastikan folder `UPLOAD_DIR` persisten (volume) agar foto barang tidak hilang.

`Dockerfile` dan `compose.yml` juga tersedia.
