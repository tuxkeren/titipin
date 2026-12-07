"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { payDPAction, payFinalAction } from "@/app/actions";
import { PAYMENT_META, type PaymentMethod } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";

const METHOD_ICONS: Record<PaymentMethod, ReactNode> = {
  QRIS: (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <path d="M14 14h3v3h-3zM20 14v.01M14 20v.01M20 20v.01M20 17v.01M17 20v.01" strokeLinecap="round" />
    </svg>
  ),
  BANK: (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3 9 9-5 9 5M4 9h16M6 9v8m4-8v8m4-8v8m4-8v8M3 20h18" />
    </svg>
  ),
  EWALLET: (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7a2 2 0 0 1 2-2h11a1 1 0 0 1 1 1v2M4 7v10a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1v-2" />
      <path d="M20 10h-4a2 2 0 0 0 0 4h4a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1Z" />
    </svg>
  ),
};

function buildQr(seed: string) {
  const size = 25;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const cells: boolean[] = [];
  let state = hash >>> 0;
  for (let i = 0; i < size * size; i += 1) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    cells.push(((state >>> 0) % 100) > 48);
  }
  const setCell = (x: number, y: number, value: boolean) => {
    if (x >= 0 && y >= 0 && x < size && y < size) cells[y * size + x] = value;
  };
  const finder = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const edge = x === 0 || y === 0 || x === 6 || y === 6;
        const center = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        setCell(ox + x, oy + y, edge || center);
      }
    }
    for (let y = -1; y < 8; y += 1) {
      for (let x = -1; x < 8; x += 1) {
        if ((x === -1 || x === 7 || y === -1 || y === 7) && x >= 0 && y >= 0) {
          setCell(ox + x, oy + y, false);
        }
      }
    }
  };
  finder(0, 0);
  finder(size - 7, 0);
  finder(0, size - 7);
  return { size, cells };
}

function QrMock({ seed }: { seed: string }) {
  const qr = useMemo(() => buildQr(seed), [seed]);
  return (
    <div className="relative mx-auto w-44 rounded-2xl bg-white p-2.5 shadow-sm ring-1 ring-line">
      <svg viewBox={`0 0 ${qr.size} ${qr.size}`} className="size-full" aria-hidden="true">
        <rect width={qr.size} height={qr.size} fill="#fff" />
        {qr.cells.map((filled, index) =>
          filled ? (
            <rect
              key={index}
              x={index % qr.size}
              y={Math.floor(index / qr.size)}
              width="1"
              height="1"
              fill="#211b17"
            />
          ) : null,
        )}
      </svg>
      <span className="absolute inset-0 m-auto grid size-9 place-items-center rounded-lg bg-brand-600 text-[9px] font-extrabold text-white shadow">
        DEMO
      </span>
    </div>
  );
}

export function MockPayment({
  code,
  kind,
  amount,
  continueHref,
  continueLabel = "Lanjut",
  ctaLabel = "Bayar sekarang",
}: {
  code: string;
  kind: "DP" | "LUNAS";
  amount: number;
  continueHref: string;
  continueLabel?: string;
  ctaLabel?: string;
}) {
  const router = useRouter();
  const [method, setMethod] = useState<PaymentMethod>("QRIS");
  const [screenOpen, setScreenOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [seconds, setSeconds] = useState(15 * 60);

  const vaNumber = `8808 1200 ${String(amount).padStart(8, "0").slice(-8, -4)} ${String(amount).padStart(8, "0").slice(-4)}`;

  useEffect(() => {
    if (!screenOpen || paid) return;
    const timer = window.setInterval(() => {
      setSeconds((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screenOpen, paid]);

  useEffect(() => {
    if (!screenOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pending) setScreenOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [screenOpen, pending]);

  useEffect(() => {
    if (!paid) return;
    const timer = window.setTimeout(() => {
      router.push(continueHref);
      router.refresh();
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [paid, router, continueHref]);

  async function handlePay() {
    setPending(true);
    setError(null);
    const result =
      kind === "DP" ? await payDPAction(code, method) : await payFinalAction(code, method);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setPaid(true);
  }

  async function copyVa() {
    try {
      await navigator.clipboard.writeText(vaNumber.replace(/\s/g, ""));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Nggak bisa menyalin otomatis. Salin nomornya manual ya.");
    }
  }

  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const rest = String(seconds % 60).padStart(2, "0");

  return (
    <>
      <div className="space-y-3">
        {(Object.keys(PAYMENT_META) as PaymentMethod[]).map((key) => {
          const active = method === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setMethod(key)}
              aria-pressed={active}
              className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                active
                  ? "border-brand-500 bg-brand-50/70 ring-2 ring-brand-100"
                  : "border-line bg-white hover:border-brand-200"
              }`}
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${active ? "bg-brand-600 text-white" : "bg-sand text-ink"}`}>
                {METHOD_ICONS[key]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold text-ink">{PAYMENT_META[key].label}</span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">{PAYMENT_META[key].hint}</span>
              </span>
              <span
                className={`grid size-5 shrink-0 place-items-center rounded-full border ${
                  active ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white"
                }`}
                aria-hidden="true"
              >
                {active ? (
                  <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-2xl bg-sand/70 px-4 py-3">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-muted">
            {kind === "DP" ? "DP 50% yang dibayar" : "Sisa yang dilunasi"}
          </span>
          <span className="text-lg font-extrabold tracking-tight text-ink">{formatRupiah(amount)}</span>
        </div>
      </div>

      <button
        type="button"
        className="btn-primary mt-4 w-full"
        onClick={() => {
          setSeconds(15 * 60);
          setScreenOpen(true);
        }}
      >
        {ctaLabel}
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      </button>

      <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
        Ini pembayaran simulasi. Nggak ada uang yang benar-benar ditagih.
      </p>

      {screenOpen ? (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/55 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mock-payment-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !pending && !paid) setScreenOpen(false);
          }}
        >
          <div className="max-h-[92dvh] w-full overflow-y-auto rounded-t-[2rem] bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-[2rem] sm:p-6">
            {paid ? (
              <div className="flex flex-col items-center py-10 text-center">
                <span className="grid size-20 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                  <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 4.5 4.5L19 6.5" />
                  </svg>
                </span>
                <h3 className="mt-5 text-xl font-extrabold text-ink">
                  {kind === "DP" ? "DP berhasil dibayar!" : "Pesanan sudah lunas!"}
                </h3>
                <p className="mt-1 text-sm text-muted">{formatRupiah(amount)} · simulasi</p>
                <p className="mt-4 text-xs text-muted">Mengalihkan halaman…</p>
                <button type="button" onClick={() => router.push(continueHref)} className="btn-primary mt-5">
                  {continueLabel}
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-600">
                      Pembayaran simulasi
                    </p>
                    <h3 id="mock-payment-title" className="mt-1 text-lg font-extrabold text-ink">
                      {PAYMENT_META[method].label}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScreenOpen(false)}
                    disabled={pending}
                    className="grid size-8 place-items-center rounded-full bg-sand text-muted transition hover:bg-brand-100 hover:text-ink disabled:opacity-40"
                    aria-label="Tutup layar pembayaran"
                  >
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] font-semibold leading-relaxed text-amber-800">
                  <span>Mode demo: pembayaran simulasi. Jangan transfer uang beneran.</span>
                  <span className="ml-2 shrink-0 rounded-md bg-white px-2 py-1 font-mono font-bold text-amber-900">{minutes}:{rest}</span>
                </div>

                <div className="mt-5 rounded-2xl border border-line p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Total tagihan</span>
                    <span className="text-xl font-extrabold text-ink">{formatRupiah(amount)}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {kind === "DP" ? `DP 50% · ${code}` : `Pelunasan · ${code}`}
                  </p>

                  <div className="mt-4">
                    {method === "QRIS" ? (
                      <div className="text-center">
                        <QrMock seed={`${code}-${kind}-${amount}`} />
                        <p className="mt-3 text-[11px] leading-relaxed text-muted">
                          Scan QR contoh ini pakai m-banking atau e-wallet favoritmu.
                        </p>
                      </div>
                    ) : method === "BANK" ? (
                      <div className="rounded-xl bg-sand/70 p-3.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Virtual account (simulasi)</p>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <p className="font-mono text-base font-extrabold tracking-wide text-ink">{vaNumber}</p>
                          <button
                            type="button"
                            onClick={copyVa}
                            className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-brand-700 ring-1 ring-line transition hover:bg-brand-50"
                          >
                            {copied ? "Tersalin" : "Salin"}
                          </button>
                        </div>
                        <p className="mt-2 text-[11px] text-muted">Bank Demo · a.n. Titipin Jastip</p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="flex gap-2">
                          {["GoPay", "OVO", "DANA"].map((wallet) => (
                            <span key={wallet} className="flex-1 rounded-xl bg-sand px-2 py-2 text-center text-[11px] font-bold text-ink ring-1 ring-line">
                              {wallet}
                            </span>
                          ))}
                        </div>
                        <div className="rounded-xl bg-sand/70 p-3.5">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Nomor e-wallet tujuan</p>
                          <p className="mt-1 font-mono text-base font-extrabold text-ink">0812 0000 0000</p>
                          <p className="mt-1 text-[11px] text-muted">a.n. Titipin Jastip · simulasi</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {error ? (
                  <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                    {error}
                  </p>
                ) : null}

                <button
                  type="button"
                  onClick={handlePay}
                  disabled={pending}
                  className="btn-primary mt-4 w-full"
                >
                  {pending ? (
                    <>
                      <svg viewBox="0 0 24 24" className="size-4 animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                        <path d="M21 12a9 9 0 1 1-6-8.5" />
                      </svg>
                      Memproses pembayaran…
                    </>
                  ) : (
                    "Bayar sekarang"
                  )}
                </button>
                <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
                  Dengan menekan tombol ini, status pembayaran langsung diperbarui di sistem demo.
                </p>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
