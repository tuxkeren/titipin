"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { addProductAction, type FormState } from "@/app/actions";
import { computeSellingPrice, formatForeign } from "@/lib/currency";
import { formatRupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/constants";

const CATEGORIES = KATEGORI.filter((category) => category !== "Semua");

export function AddProductForm({
  tripId,
  currency,
  exchangeRate,
  markupPercent,
}: {
  tripId: number;
  currency: string;
  exchangeRate: number;
  markupPercent: number;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(addProductAction, null);
  const [price, setPrice] = useState("");
  const [override, setOverride] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const computed = useMemo(() => {
    const foreign = Number(price.replace(",", "."));
    if (!Number.isFinite(foreign) || foreign <= 0) return 0;
    return computeSellingPrice(foreign, exchangeRate, markupPercent);
  }, [price, exchangeRate, markupPercent]);

  const finalPrice = override ? Number(override.replace(/\D/g, "")) : computed;

  return (
    <form action={formAction} className="card p-5" id="tambah-barang">
      <input type="hidden" name="tripId" value={tripId} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Barang baru</p>
          <h2 className="mt-1 text-lg font-extrabold text-ink">Tambah ke katalog</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Masukkan harga di mata uang trip. Harga Rupiah dihitung otomatis.
          </p>
        </div>
        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-extrabold text-brand-700">{currency}</span>
      </div>

      {state?.error ? (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {state.error}
        </p>
      ) : null}

      <div className="mt-4 space-y-3">
        <div>
          <label htmlFor="product-name" className="label">Nama barang</label>
          <input id="product-name" name="name" className="field" placeholder="Contoh: Lip balm mint" required minLength={2} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="product-store" className="label">Toko</label>
            <input id="product-store" name="store" className="field" placeholder="Drugstore" required minLength={2} />
          </div>
          <div>
            <label htmlFor="product-category" className="label">Kategori</label>
            <select id="product-category" name="category" className="field" defaultValue="Perawatan">
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="product-photo" className="label">Foto barang</label>
          <label
            htmlFor="product-photo"
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line bg-sand/40 px-3 py-3 transition hover:border-brand-300 hover:bg-brand-50/40"
          >
            <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-white text-lg ring-1 ring-line">
              {preview ? (
                <img src={preview} alt="" className="size-full object-cover" />
              ) : (
                <span aria-hidden="true">📷</span>
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-extrabold text-ink">
                {fileName || "Pilih foto (maks. 5 MB)"}
              </span>
              <span className="mt-0.5 block text-[10px] text-muted">JPG, PNG, WEBP, GIF, atau SVG</span>
            </span>
            <input
              id="product-photo"
              name="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                setFileName(file?.name ?? "");
                if (preview) URL.revokeObjectURL(preview);
                setPreview(file ? URL.createObjectURL(file) : null);
              }}
            />
          </label>
          <input
            name="imageUrl"
            className="field mt-2 !py-2 !text-xs"
            placeholder="Atau tempel URL foto (opsional)"
          />
        </div>

        <div>
          <label htmlFor="product-price" className="label">Harga di {currency}</label>
          <div className="relative">
            <input
              id="product-price"
              name="priceForeign"
              className="field !pr-16"
              inputMode="decimal"
              placeholder="980"
              required
              value={price}
              onChange={(event) => setPrice(event.target.value)}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-extrabold text-muted">{currency}</span>
          </div>
          {price ? (
            <p className="mt-1 text-[10px] text-muted">Contoh tampil: {formatForeign(Number(price.replace(",", ".")) || 0, currency)}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="product-override" className="label">
            Override harga Rupiah <span className="font-medium text-muted">(opsional)</span>
          </label>
          <input
            id="product-override"
            name="overrideIdr"
            className="field"
            inputMode="numeric"
            placeholder="Kosongkan untuk pakai harga otomatis"
            value={override}
            onChange={(event) => setOverride(event.target.value)}
          />
        </div>

        <div className="rounded-xl bg-sand/70 px-3.5 py-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted">Harga jual Rupiah</span>
            <span className="text-base font-extrabold text-brand-700">{formatRupiah(finalPrice || 0)}</span>
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-muted">
            {override
              ? "Memakai override manual."
              : `Otomatis: ${currency} × kurs Rp ${new Intl.NumberFormat("id-ID").format(exchangeRate)} × markup ${markupPercent}%, dibulatkan ke atas per Rp 1.000.`}
          </p>
        </div>

        <div>
          <label htmlFor="product-description" className="label">Deskripsi singkat <span className="font-medium text-muted">(opsional)</span></label>
          <textarea
            id="product-description"
            name="description"
            className="field min-h-16 resize-y !text-xs"
            placeholder="Ceritakan singkat barangnya…"
          />
        </div>
      </div>

      <button type="submit" className="btn-primary mt-4 w-full" disabled={pending}>
        {pending ? "Menyimpan barang…" : "Tambah ke katalog"}
      </button>
    </form>
  );
}
