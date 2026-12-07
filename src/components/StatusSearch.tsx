"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function StatusSearch({ initialCode = "" }: { initialCode?: string }) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!clean) {
      setError("Masukkan kode pesanan dulu ya. Contoh: TTP-SMPL01");
      return;
    }
    setError(null);
    startTransition(() => {
      router.push(`/status/${encodeURIComponent(clean)}`);
    });
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="order-code" className="label">Kode pesanan</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
          <input
            id="order-code"
            name="code"
            value={code}
            onChange={(event) => {
              setCode(event.target.value.toUpperCase());
              setError(null);
            }}
            placeholder="TTP-XXXXXX"
            className="field !pl-11 font-mono uppercase tracking-wider"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-describedby={error ? "kode-error" : undefined}
          />
        </div>
        <button type="submit" className="btn-primary shrink-0" disabled={pending}>
          {pending ? "Mencari…" : "Cek status"}
        </button>
      </div>
      {error ? (
        <p id="kode-error" role="alert" className="mt-2 text-xs font-semibold text-red-600">{error}</p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted">
        <span className="font-semibold">Coba contoh:</span>
        {["TTP-SMPL01", "TTP-SMPL03", "TTP-SMPL13"].map((demo) => (
          <button
            key={demo}
            type="button"
            onClick={() => {
              setCode(demo);
              setError(null);
              startTransition(() => router.push(`/status/${demo}`));
            }}
            className="rounded-full border border-line bg-white px-2.5 py-1 font-mono font-bold text-brand-700 transition hover:border-brand-300 hover:bg-brand-50"
          >
            {demo}
          </button>
        ))}
      </div>
    </form>
  );
}
