"use client";

import { useActionState, useMemo, useState } from "react";
import { createTripAction, type FormState } from "@/app/actions";
import { CURRENCIES, computeSellingPrice, currencyInfo } from "@/lib/currency";
import { formatRupiah } from "@/lib/format";

export function TripForm({
  defaultStart,
  defaultEnd,
  defaultDeadline,
}: {
  defaultStart: string;
  defaultEnd: string;
  defaultDeadline: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(createTripAction, null);
  const [currency, setCurrency] = useState("JPY");
  const [rate, setRate] = useState("120");
  const [markup, setMarkup] = useState("20");

  const info = currencyInfo(currency === "LAINNYA" ? "USD" : currency);
  const sampleForeign = info.decimals === 0 ? 1000 : 100;
  const preview = useMemo(() => {
    const numericRate = Number(rate.replace(",", "."));
    const numericMarkup = Number(markup.replace(",", "."));
    if (!(numericRate > 0)) return 0;
    return computeSellingPrice(sampleForeign, numericRate, numericMarkup || 0);
  }, [sampleForeign, rate, markup]);

  return (
    <form action={formAction} className="card p-5 sm:p-6">
      {state?.error ? (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {state.error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="trip-country" className="label">Negara tujuan</label>
          <input id="trip-country" name="country" className="field" placeholder="Jepang, Korea, Singapura…" required minLength={2} />
        </div>
        <div>
          <label htmlFor="trip-city" className="label">Kota / area <span className="font-medium text-muted">(opsional)</span></label>
          <input id="trip-city" name="city" className="field" placeholder="Tokyo & Osaka" />
        </div>

        <div>
          <label htmlFor="trip-start" className="label">Tanggal belanja mulai</label>
          <input id="trip-start" name="shoppingStart" type="date" className="field" defaultValue={defaultStart} required />
        </div>
        <div>
          <label htmlFor="trip-end" className="label">Tanggal belanja selesai</label>
          <input id="trip-end" name="shoppingEnd" type="date" className="field" defaultValue={defaultEnd} required />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="trip-deadline" className="label">Deadline pesanan</label>
          <input
            id="trip-deadline"
            name="orderDeadline"
            type="datetime-local"
            className="field"
            defaultValue={defaultDeadline}
            required
          />
          <p className="mt-1 text-[10px] text-muted">Setelah waktu ini, pelanggan tidak bisa menambah pesanan untuk trip ini.</p>
        </div>

        <div>
          <label htmlFor="trip-currency" className="label">Mata uang asing</label>
          <select
            id="trip-currency"
            name="currency"
            className="field"
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
          >
            {CURRENCIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.code} — {item.label}
              </option>
            ))}
            <option value="LAINNYA">Lainnya…</option>
          </select>
          {currency === "LAINNYA" ? (
            <input
              name="customCurrency"
              className="field mt-2 uppercase"
              placeholder="Kode 3 huruf, contoh CHF"
              maxLength={3}
              required
            />
          ) : null}
        </div>
        <div>
          <label htmlFor="trip-rate" className="label">Kurs ke Rupiah (1 {currency === "LAINNYA" ? "unit" : currency})</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-muted">Rp</span>
            <input
              id="trip-rate"
              name="exchangeRate"
              className="field !pl-9"
              inputMode="decimal"
              value={rate}
              onChange={(event) => setRate(event.target.value)}
              placeholder="120"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="trip-markup" className="label">Markup jasa titip (%)</label>
          <div className="relative">
            <input
              id="trip-markup"
              name="markupPercent"
              className="field !pr-8"
              inputMode="numeric"
              value={markup}
              onChange={(event) => setMarkup(event.target.value)}
              placeholder="20"
              required
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-muted">%</span>
          </div>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="trip-note" className="label">Catatan trip <span className="font-medium text-muted">(opsional)</span></label>
          <input id="trip-note" name="note" className="field" placeholder="Contoh: fokus drugstore dan toko oleh-oleh" />
        </div>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-sand/50 p-3.5">
        <input type="checkbox" name="isOpen" defaultChecked className="mt-0.5 size-4 accent-[#d94a15]" />
        <span>
          <span className="block text-sm font-extrabold text-ink">Tampilkan sebagai trip aktif di beranda</span>
          <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
            Trip lain otomatis ditutup dari beranda, tapi semua datanya tetap tersimpan.
          </span>
        </span>
      </label>

      <div className="mt-4 rounded-2xl bg-brand-50/60 px-4 py-3 text-xs text-brand-900">
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold text-brand-800">Simulasi {new Intl.NumberFormat("id-ID").format(sampleForeign)} {currency === "LAINNYA" ? "unit" : currency}</span>
          <span className="text-base font-extrabold text-brand-700">{formatRupiah(preview)}</span>
        </div>
        <p className="mt-1 text-[10px] text-brand-800/70">
          Harga jual = harga asing × kurs × (1 + markup), dibulatkan ke atas per Rp 1.000.
        </p>
      </div>

      <button type="submit" className="btn-primary mt-5 w-full" disabled={pending}>
        {pending ? "Menyimpan trip…" : "Simpan trip"}
      </button>
    </form>
  );
}
