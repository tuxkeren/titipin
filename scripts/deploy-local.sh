#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "==> Build"
npm run build

echo "==> Siapkan standalone"
mkdir -p "$ROOT/uploads"
rm -rf .next/standalone/.next/static .next/standalone/public
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
rm -f .next/standalone/.env .next/standalone/.env.production

echo "==> Restart service"
systemctl --user restart titipin.service
sleep 2
systemctl --user --no-pager status titipin.service | head -8
curl -fsS http://127.0.0.1:3010/api/health
echo
echo "Selesai. URL publik ada di:"
journalctl --user -u titipin-tunnel.service --no-pager | grep -Eo 'https://[a-z0-9-]+\.trycloudflare\.com' | tail -1 || true
