import { ITEM_STATUSES, STATUS_META, type ItemStatus } from "@/lib/constants";

export function StatusTracker({ status, compact = false }: { status: ItemStatus; compact?: boolean }) {
  const currentIndex = ITEM_STATUSES.indexOf(status);

  return (
    <ol className={`grid grid-cols-4 ${compact ? "gap-1" : "gap-2"}`} aria-label={`Status: ${STATUS_META[status].label}`}>
      {ITEM_STATUSES.map((step, index) => {
        const done = index < currentIndex;
        const current = index === currentIndex;
        return (
          <li key={step} className="relative flex flex-col items-center gap-1.5">
            {index > 0 ? (
              <span
                className={`absolute right-1/2 top-3.5 h-0.5 w-full ${done || current ? "bg-brand-500" : "bg-line"}`}
                aria-hidden="true"
              />
            ) : null}
            <span
              className={`relative z-10 grid place-items-center rounded-full text-[10px] font-extrabold transition-colors ${
                compact ? "size-7" : "size-8"
              } ${
                done
                  ? "bg-brand-600 text-white"
                  : current
                    ? "bg-brand-100 text-brand-700 ring-2 ring-brand-500 ring-offset-2 ring-offset-white"
                    : "bg-white text-muted ring-1 ring-line"
              }`}
            >
              {done ? (
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 12 4 4L19 6" />
                </svg>
              ) : (
                index + 1
              )}
            </span>
            <span
              className={`text-center text-[10px] font-bold leading-tight sm:text-[11px] ${
                current ? "text-brand-700" : done ? "text-ink" : "text-muted"
              }`}
            >
              {STATUS_META[step].short}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function PaymentBadge({ status }: { status: "BELUM" | "DP" | "LUNAS" }) {
  if (status === "LUNAS") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700 ring-1 ring-emerald-200">
        <span className="size-1.5 rounded-full bg-emerald-500" />
        Lunas
      </span>
    );
  }
  if (status === "DP") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-extrabold text-brand-700 ring-1 ring-brand-200">
        <span className="size-1.5 rounded-full bg-brand-500" />
        DP dibayar
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-600 ring-1 ring-slate-200">
      <span className="size-1.5 rounded-full bg-slate-400" />
      Belum dibayar
    </span>
  );
}
