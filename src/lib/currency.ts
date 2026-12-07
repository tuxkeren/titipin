export type CurrencyInfo = {
  code: string;
  label: string;
  symbol: string;
  decimals: number;
};

export const CURRENCIES: CurrencyInfo[] = [
  { code: "JPY", label: "Yen Jepang", symbol: "¥", decimals: 0 },
  { code: "KRW", label: "Won Korea", symbol: "₩", decimals: 0 },
  { code: "SGD", label: "Dolar Singapura", symbol: "S$", decimals: 2 },
  { code: "THB", label: "Baht Thailand", symbol: "฿", decimals: 2 },
  { code: "USD", label: "Dolar Amerika", symbol: "$", decimals: 2 },
  { code: "MYR", label: "Ringgit Malaysia", symbol: "RM", decimals: 2 },
  { code: "EUR", label: "Euro", symbol: "€", decimals: 2 },
  { code: "AUD", label: "Dolar Australia", symbol: "A$", decimals: 2 },
  { code: "GBP", label: "Pound Inggris", symbol: "£", decimals: 2 },
  { code: "CNY", label: "Yuan Tiongkok", symbol: "CN¥", decimals: 2 },
  { code: "HKD", label: "Dolar Hong Kong", symbol: "HK$", decimals: 2 },
  { code: "TWD", label: "Dolar Taiwan", symbol: "NT$", decimals: 0 },
];

export const CURRENCY_CODES = CURRENCIES.map((currency) => currency.code);

export function currencyInfo(code: string): CurrencyInfo {
  return (
    CURRENCIES.find((currency) => currency.code === code.toUpperCase()) ?? {
      code: code.toUpperCase(),
      label: code.toUpperCase(),
      symbol: code.toUpperCase(),
      decimals: 2,
    }
  );
}

export function formatForeign(value: number | string | null | undefined, code: string) {
  const info = currencyInfo(code);
  const amount = Number(value ?? 0);
  return `${info.code} ${new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: info.decimals,
    maximumFractionDigits: info.decimals,
  }).format(Number.isFinite(amount) ? amount : 0)}`;
}

export function computeSellingPrice(
  priceForeign: number,
  exchangeRate: number,
  markupPercent: number,
) {
  const raw = priceForeign * exchangeRate * (1 + markupPercent / 100);
  return Math.ceil(raw / 1000) * 1000;
}

export function formatRate(value: number) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(value);
}
