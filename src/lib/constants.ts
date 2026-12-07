export const SITE = {
  name: "Titipin",
  tagline: "Jastip Jepang, titip apa aja",
  whatsapp: "6281200000000",
  instagram: "@titipin.jastip",
};

export type ItemStatus = "DICARI" | "KETEMU" | "DIBELI" | "DIKIRIM";

export const ITEM_STATUSES: ItemStatus[] = ["DICARI", "KETEMU", "DIBELI", "DIKIRIM"];

export const STATUS_META: Record<
  ItemStatus,
  { label: string; short: string; description: string; emoji: string }
> = {
  DICARI: {
    label: "Dicari",
    short: "Dicari",
    description: "Barangnya lagi dicari di toko",
    emoji: "🔎",
  },
  KETEMU: {
    label: "Ketemu",
    short: "Ketemu",
    description: "Barang sudah ketemu, siap dibeli",
    emoji: "✨",
  },
  DIBELI: {
    label: "Dibeli",
    short: "Dibeli",
    description: "Sudah dibeli dan dibawa pulang",
    emoji: "🛍️",
  },
  DIKIRIM: {
    label: "Dikirim",
    short: "Dikirim",
    description: "Sedang dikirim ke alamat kamu",
    emoji: "📦",
  },
};

export type PaymentMethod = "QRIS" | "BANK" | "EWALLET";

export const PAYMENT_META: Record<
  PaymentMethod,
  { label: string; hint: string; note: string }
> = {
  QRIS: {
    label: "QRIS",
    hint: "Scan pakai m-banking atau e-wallet apa aja",
    note: "QR code di halaman ini hanya contoh untuk simulasi.",
  },
  BANK: {
    label: "Transfer bank",
    hint: "Virtual account simulasi, tanpa biaya admin",
    note: "Nomor VA di halaman ini fiktif dan hanya untuk demo.",
  },
  EWALLET: {
    label: "E-wallet",
    hint: "GoPay, OVO, DANA, atau ShopeePay",
    note: "Pembayaran e-wallet di sini hanya simulasi.",
  },
};

export const PAYMENT_STATUS_LABEL = {
  BELUM: "Belum dibayar",
  DP: "DP dibayar",
  LUNAS: "Lunas",
} as const;

export const TRIP_IMAGE = "/images/hero-japan.svg";

export const KATEGORI = [
  "Semua",
  "Perawatan",
  "Makanan",
  "Minuman",
  "Pakaian",
  "Rumah tangga",
  "Alat tulis",
] as const;
