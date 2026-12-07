#!/usr/bin/env bash
# Backup harian database Titipin.
# Pakai: ./scripts/backup.sh [file-env]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${1:-$ROOT/.env.production}"
OUT_DIR="${BACKUP_DIR:-$ROOT/backups}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "File env tidak ditemukan: $ENV_FILE" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "DATABASE_URL kosong di $ENV_FILE" >&2
  exit 1
fi

mkdir -p "$OUT_DIR"
STAMP="$(date +%Y%m%d-%H%M%S)"
FILE="$OUT_DIR/titipin-$STAMP.sql.gz"

pg_dump "$DATABASE_URL" --no-owner --no-privileges | gzip > "$FILE"
echo "Backup tersimpan: $FILE"

# Simpan 14 hari terakhir.
find "$OUT_DIR" -name 'titipin-*.sql.gz' -type f -mtime +14 -delete
