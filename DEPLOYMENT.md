# Deployment Titipin

## Status saat ini

- Aplikasi: `/home/athailah/Projects/titipin`
- Service aplikasi: `titipin.service` (systemd user)
- Service tunnel: `titipin-tunnel.service` (Cloudflare Quick Tunnel)
- Database: PostgreSQL `titipin_prod`, user `titipin_app`
- Upload foto: `/home/athailah/Projects/titipin/uploads`
- Admin: `/admin` — email & password ada di `.env.production`
- URL publik: **https://custom-mtv-eggs-award.trycloudflare.com**

> URL di atas adalah Cloudflare **Quick Tunnel** (tanpa akun). URL tetap hidup
> selama service tunnel berjalan, tetapi akan berubah jika tunnel di-restart.
> Cek URL terbaru dengan perintah di bawah.

## Perintah harian

```bash
# status
systemctl --user status titipin.service
systemctl --user status titipin-tunnel.service

# URL publik terbaru
journalctl --user -u titipin-tunnel.service --no-pager \
  | grep -Eo 'https://[a-z0-9-]+\.trycloudflare\.com' | tail -1

# log aplikasi
journalctl --user -u titipin.service -f

# deploy ulang setelah ada perubahan kode
./scripts/deploy-local.sh
```

## Database

Data tersimpan di PostgreSQL lokal dan otomatis di-backup setiap hari ke
`backups/` melalui `titipin-backup.timer`.

```bash
# backup manual
./scripts/backup.sh /home/athailah/Projects/titipin/.env.production

# buka database
psql "postgresql://titipin_app:<password>@localhost:5432/titipin_prod"
```

Password koneksi ada di `.env.production` (jangan di-commit).

## Pindah ke Abacus SuperComputer

Kalau akses SuperComputer sudah siap:

1. Buat PostgreSQL managed, ambil `DATABASE_URL`.
2. Clone/copy project ini ke server.
3. Set `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`,
   dan `UPLOAD_DIR` (folder persisten).
4. `npm ci && npm run build`
5. `node --env-file=.env.production scripts/seed.mjs`
6. Jalankan `node .next/standalone/server.js` (port 3000) dengan
   `.next/static` dan `public` sudah disalin ke folder standalone.
7. Buka port tersebut lewat fitur public URL SuperComputer.
8. Pastikan volume `UPLOAD_DIR` persisten supaya foto barang tidak hilang.

Catatan: `npm run db:setup` / `scripts/seed.mjs` bersifat menambah, bukan menghapus.
Tombol **Reset data contoh** hanya menghapus pesanan bertanda `is_sample`, sehingga
pesanan asli tetap aman.

Alternatif container: `docker compose up -d --build` (database + app sekaligus).
