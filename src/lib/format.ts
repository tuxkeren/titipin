const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

export function formatRupiah(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return `Rp ${rupiahFormatter.format(Number.isFinite(n) ? n : 0)}`;
}

export function formatTanggal(value: string | Date, opts?: { withYear?: boolean; short?: boolean }) {
  const date = typeof value === "string" ? new Date(`${value}T00:00:00+07:00`) : value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: opts?.short ? "short" : "long",
    year: opts?.withYear === false ? undefined : "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function formatTanggalRange(start: string, end: string) {
  const s = new Date(`${start}T00:00:00+07:00`);
  const e = new Date(`${end}T00:00:00+07:00`);
  const sameMonth =
    s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear();
  if (sameMonth) {
    return `${s.getDate()}–${e.getDate()} ${new Intl.DateTimeFormat("id-ID", {
      month: "long",
      year: "numeric",
    }).format(e)}`;
  }
  return `${formatTanggal(start, { withYear: false })} – ${formatTanggal(end)}`;
}

export function formatTanggalWaktu(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function sisaHari(deadline: string | Date) {
  const target = typeof deadline === "string" ? new Date(deadline) : deadline;
  const diff = target.getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86_400_000));
}

export function formatWhatsapp(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return value;
  if (digits.startsWith("62")) return `+${digits}`;
  if (digits.startsWith("0")) return `+62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `+62${digits}`;
  return `+${digits}`;
}

export function waLink(number: string, message: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
