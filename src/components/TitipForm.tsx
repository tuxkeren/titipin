"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import type { Product, Trip } from "@/lib/data";
import { createOrderAction, type FormState } from "@/app/actions";
import { formatRupiah, formatTanggalRange } from "@/lib/format";
import { formatForeign } from "@/lib/currency";

function StepPill({ number, label, active }: { number: number; label: string; active?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 text-xs font-bold ${active ? "text-brand-700" : "text-muted"}`}>
      <span
        className={`grid size-6 place-items-center rounded-full text-[10px] font-extrabold ${
          active ? "bg-brand-600 text-white" : "bg-white text-muted ring-1 ring-line"
        }`}
      >
        {number}
      </span>
      {label}
    </span>
  );
}

function QtyStepper({
  qty,
  onChange,
  label,
}: {
  qty: number;
  onChange: (next: number) => void;
  label: string;
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white p-1">
      <button
        type="button"
        className="grid size-7 place-items-center rounded-full text-muted transition hover:bg-sand hover:text-ink disabled:opacity-40"
        onClick={() => onChange(Math.max(0, qty - 1))}
        aria-label={`Kurangi jumlah ${label}`}
      >
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M5 12h14" />
        </svg>
      </button>
      <span className="w-7 text-center text-xs font-extrabold" aria-live="polite">{qty}</span>
      <button
        type="button"
        className="grid size-7 place-items-center rounded-full bg-brand-50 text-brand-700 transition hover:bg-brand-600 hover:text-white disabled:opacity-40"
        onClick={() => onChange(Math.min(20, qty + 1))}
        aria-label={`Tambah jumlah ${label}`}
        disabled={qty >= 20}
      >
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
}

export function TitipForm({
  trip,
  products,
  initialProductId,
}: {
  trip: Trip;
  products: Product[];
  initialProductId?: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(createOrderAction, null);
  const [selected, setSelected] = useState<Record<string, number>>(() => {
    if (initialProductId && products.some((p) => p.id === initialProductId)) {
      return { [initialProductId]: 1 };
    }
    return {};
  });
  const [customRequests, setCustomRequests] = useState<string[]>([""]);

  const selectedProducts = useMemo(
    () =>
      products
        .filter((product) => (selected[product.id] ?? 0) > 0)
        .map((product) => ({ product, qty: selected[product.id] })),
    [products, selected],
  );

  const total = selectedProducts.reduce((sum, item) => sum + item.product.priceIdr * item.qty, 0);
  const dp = Math.ceil(total / 2);
  const filledCustom = customRequests.filter((request) => request.trim()).length;
  const hasSomething = selectedProducts.length > 0 || filledCustom > 0;
  const itemCount = selectedProducts.reduce((sum, item) => sum + item.qty, 0) + filledCustom;

  function toggle(product: Product, checked: boolean) {
    setSelected((current) => {
      const next = { ...current };
      if (checked) next[product.id] = Math.max(1, next[product.id] ?? 1);
      else delete next[product.id];
      return next;
    });
  }

  function setQty(product: Product, qty: number) {
    setSelected((current) => {
      const next = { ...current };
      if (qty <= 0) delete next[product.id];
      else next[product.id] = qty;
      return next;
    });
  }

  function updateCustom(index: number, value: string) {
    setCustomRequests((current) => current.map((item, i) => (i === index ? value : item)));
  }

  function addCustom() {
    setCustomRequests((current) => (current.length >= 5 ? current : [...current, ""]));
  }

  function removeCustom(index: number) {
    setCustomRequests((current) => current.filter((_, i) => i !== index));
  }

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-[1fr_23rem] lg:items-start">
      <input type="hidden" name="tripId" value={trip.id} />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-line bg-white px-4 py-3">
          <StepPill number={1} label="Isi data" active />
          <span className="hidden h-px w-6 bg-line sm:block" />
          <StepPill number={2} label="Pilih barang" active />
          <span className="hidden h-px w-6 bg-line sm:block" />
          <StepPill number={3} label="Bayar DP" />
        </div>

        {state?.error ? (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <svg viewBox="0 0 24 24" className="mt-0.5 size-4.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5m0 3h.01" />
            </svg>
            <span>{state.error}</span>
          </div>
        ) : null}

        {/* DATA DIRI */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-ink">Data kamu</h2>
              <p className="mt-1 text-sm text-muted">Buat admin tahu pesanan ini punya siapa.</p>
            </div>
            <span className="hidden rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-700 sm:inline-flex">
              Wajib diisi
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="customerName" className="label">Nama lengkap</label>
              <input
                id="customerName"
                name="customerName"
                className="field"
                placeholder="Contoh: Rani Putri"
                autoComplete="name"
                required
                minLength={2}
              />
            </div>
            <div>
              <label htmlFor="whatsapp" className="label">Nomor WhatsApp</label>
              <input
                id="whatsapp"
                name="whatsapp"
                className="field"
                placeholder="081234567890"
                inputMode="tel"
                autoComplete="tel"
                title="Masukkan nomor WhatsApp yang aktif, contoh 081234567890"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="address" className="label">Alamat pengiriman</label>
              <textarea
                id="address"
                name="address"
                className="field min-h-24 resize-y"
                placeholder="Nama jalan, nomor rumah, kelurahan, kota, kode pos"
                autoComplete="street-address"
                required
                minLength={10}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="note" className="label">
                Catatan tambahan <span className="font-medium text-muted">(opsional)</span>
              </label>
              <input
                id="note"
                name="note"
                className="field"
                placeholder="Contoh: titipannya buat hadiah, tolong dibungkus rapi"
              />
            </div>
          </div>
        </section>

        {/* KATALOG */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-ink">Pilih barang dari katalog</h2>
              <p className="mt-1 text-sm text-muted">
                Centang barangnya, lalu atur jumlah. Harga sudah termasuk jasa titip.
              </p>
            </div>
            {itemCount > 0 ? (
              <span className="shrink-0 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-extrabold text-white">
                {itemCount} item
              </span>
            ) : null}
          </div>

          <div className="mt-5 space-y-2.5">
            {products.map((product) => {
              const qty = selected[product.id] ?? 0;
              const active = qty > 0;
              return (
                <div
                  key={product.id}
                  className={`flex items-center gap-3 rounded-2xl border p-2.5 transition-colors sm:gap-4 sm:p-3 ${
                    active ? "border-brand-300 bg-brand-50/50" : "border-line bg-white hover:border-brand-200"
                  }`}
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                    <span
                      className={`grid size-5 shrink-0 place-items-center rounded-md border transition-colors ${
                        active ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white"
                      }`}
                    >
                      {active ? (
                        <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="m5 12 4 4L19 6" />
                        </svg>
                      ) : null}
                    </span>
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={active}
                      onChange={(event) => toggle(product, event.target.checked)}
                      aria-label={`Pilih ${product.name}`}
                    />
                    <img
                      src={product.image}
                      alt=""
                      width={96}
                      height={96}
                      loading="lazy"
                      className="size-14 shrink-0 rounded-xl bg-sand object-cover sm:size-16"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-extrabold text-ink">{product.name}</span>
                      <span className="mt-0.5 block text-[11px] font-medium text-muted">
                        {product.store} · {formatForeign(product.priceForeign, product.currency)}
                      </span>
                      <span className="mt-1 block text-sm font-extrabold text-brand-700">
                        {formatRupiah(product.priceIdr)}
                      </span>
                    </span>
                  </label>

                  {active ? (
                    <QtyStepper qty={qty} onChange={(next) => setQty(product, next)} label={product.name} />
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggle(product, true)}
                      className="shrink-0 rounded-full bg-sand px-3 py-1.5 text-[11px] font-extrabold text-ink transition hover:bg-brand-100 hover:text-brand-700"
                    >
                      Tambah
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {selectedProducts.map((item, index) => (
            <div key={item.product.id} hidden>
              <input type="hidden" name={`product_${index}`} value={item.product.id} />
              <input type="hidden" name={`qty_${index}`} value={item.qty} />
            </div>
          ))}
        </section>

        {/* REQUEST KHUSUS */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-ink">Request di luar katalog</h2>
              <p className="mt-1 text-sm text-muted">
                Tulis barang yang kamu mau. Setiap request disimpan sebagai item sendiri, jadi
                harganya bisa admin isi nanti.
              </p>
            </div>
            <span className="hidden text-2xl sm:block" aria-hidden="true">📝</span>
          </div>

          <div className="mt-4 space-y-2.5">
            {customRequests.map((request, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-3.5 top-3.5 grid size-5 place-items-center rounded-full bg-sand text-[10px] font-extrabold text-muted">
                    {index + 1}
                  </span>
                  <input
                    name={`custom_${index}`}
                    value={request}
                    onChange={(event) => updateCustom(index, event.target.value)}
                    className="field !pl-11"
                    placeholder={
                      index === 0
                        ? "Contoh: Sepatu sneakers putih ukuran 39"
                        : "Request barang lainnya…"
                    }
                    maxLength={160}
                    aria-label={`Request khusus ${index + 1}`}
                  />
                </div>
                {customRequests.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeCustom(index)}
                    className="mt-1 grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-white text-muted transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    aria-label={`Hapus request ${index + 1}`}
                  >
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                ) : null}
              </div>
            ))}
          </div>

          {customRequests.length < 5 ? (
            <button
              type="button"
              onClick={addCustom}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-700 hover:text-brand-800"
            >
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Tambah request lain
            </button>
          ) : null}

          <p className="mt-4 rounded-xl bg-sand px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
            Harga request khusus belum masuk total. Admin akan cari barangnya dulu, lalu mengisi
            harga sebelum kamu bisa melunasi.
          </p>
        </section>
      </div>

      {/* RINGKASAN */}
      <aside className="lg:sticky lg:top-24">
        <div className="card overflow-hidden">
          <div className="border-b border-line bg-sand/60 px-5 py-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Ringkasan titipan</p>
            <p className="mt-1 text-sm font-bold text-ink">
              🇯🇵 {trip.country} · {formatTanggalRange(trip.shoppingStart, trip.shoppingEnd)}
            </p>
          </div>

          <div className="px-5 py-4">
            {selectedProducts.length > 0 ? (
              <ul className="space-y-2.5">
                {selectedProducts.map(({ product, qty }) => (
                  <li key={product.id} className="flex items-start justify-between gap-3 text-sm">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink">{product.name}</span>
                      <span className="text-[11px] text-muted">{qty} × {formatRupiah(product.priceIdr)}</span>
                    </span>
                    <span className="shrink-0 font-bold text-ink">{formatRupiah(product.priceIdr * qty)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Belum ada barang dari katalog yang dipilih.</p>
            )}

            {filledCustom > 0 ? (
              <div className="mt-3 rounded-xl border border-dashed border-brand-200 bg-brand-50/60 px-3 py-2 text-[11px] font-semibold leading-relaxed text-brand-800">
                {filledCustom} request khusus akan dihargai admin setelah barang ditemukan.
              </div>
            ) : null}

            <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Total barang</dt>
                <dd className="font-bold text-ink">{formatRupiah(total)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">DP 50% sekarang</dt>
                <dd className="font-extrabold text-brand-700">{formatRupiah(dp)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">Sisa setelah DP</dt>
                <dd className="font-semibold text-ink">{formatRupiah(total - dp)}</dd>
              </div>
            </dl>
          </div>

          <div className="px-5 pb-5">
            <button type="submit" className="btn-primary w-full" disabled={pending || !hasSomething}>
              {pending ? (
                <>
                  <svg viewBox="0 0 24 24" className="size-4 animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M21 12a9 9 0 1 1-6-8.5" />
                  </svg>
                  Menyimpan pesanan…
                </>
              ) : (
                <>
                  Lanjut ke pembayaran
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </>
              )}
            </button>
            {!hasSomething ? (
              <p className="mt-2 text-center text-[11px] text-muted">
                Pilih minimal satu barang atau tulis request dulu ya.
              </p>
            ) : null}
            <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
              Dengan lanjut, kamu setuju harga sudah termasuk jasa titip {trip.markupPercent}%.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-line bg-white/70 px-4 py-3 text-center text-[11px] leading-relaxed text-muted">
          Butuh bantuan?{" "}
          <Link href="/#cara-titip" className="font-bold text-brand-700 hover:text-brand-800">
            Baca cara titip
          </Link>{" "}
          atau chat admin lewat WhatsApp.
        </div>
      </aside>
    </form>
  );
}
