"use client";

import { resetSampleDataAction } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";

export function ResetSampleButton() {
  return (
    <form
      action={resetSampleDataAction}
      onSubmit={(event) => {
        const ok = window.confirm(
          "Reset data contoh? Semua pesanan contoh (TTP-SMPL…) akan dibuat ulang. Pesanan asli tidak dihapus.",
        );
        if (!ok) event.preventDefault();
      }}
    >
      <SubmitButton
        className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white px-3 py-1.5 text-[11px] font-extrabold text-brand-700 transition hover:border-brand-400 hover:bg-brand-50"
        pendingText="Mereset…"
      >
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" />
        </svg>
        Reset data contoh
      </SubmitButton>
    </form>
  );
}
