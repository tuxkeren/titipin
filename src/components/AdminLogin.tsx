"use client";

import Link from "next/link";
import { useActionState } from "react";
import { adminLoginAction, type FormState } from "@/app/actions";

export function AdminLogin() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(adminLoginAction, null);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="label">Email admin</label>
        <input
          id="email"
          name="email"
          type="email"
          className="field"
          placeholder="nama@email.com"
          autoComplete="username"
          required
        />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          className="field"
          placeholder="••••••••"
          autoComplete="current-password"
          required
        />
      </div>

      {state?.error ? (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {state.error}
        </p>
      ) : null}

      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Memeriksa akun…" : "Masuk ke panel admin"}
      </button>

      <p className="rounded-xl bg-sand px-3 py-2 text-center text-[11px] leading-relaxed text-muted">
        Halaman ini khusus pemilik toko. Kalau kamu bukan admin, kembali ke{" "}
        <Link href="/" className="font-bold text-brand-700 hover:text-brand-800">halaman toko</Link>.
      </p>
    </form>
  );
}
