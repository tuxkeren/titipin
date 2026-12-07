"use client";

import { useRouter } from "next/navigation";

export function TripSwitcher({
  trips,
  currentId,
  basePath,
}: {
  trips: { id: number; country: string; city: string; currency: string; isOpen: boolean }[];
  currentId: number;
  basePath: string;
}) {
  const router = useRouter();

  return (
    <label className="flex items-center gap-2 rounded-2xl border border-line bg-white px-3 py-2 text-xs font-semibold text-muted shadow-sm">
      <span className="hidden sm:inline">Trip aktif</span>
      <select
        value={currentId}
        onChange={(event) => router.push(`${basePath}?trip=${event.target.value}`)}
        className="max-w-[17rem] bg-transparent text-sm font-extrabold text-ink outline-none"
        aria-label="Pilih trip"
      >
        {trips.map((trip) => (
          <option key={trip.id} value={trip.id}>
            {trip.country}
            {trip.city ? ` · ${trip.city}` : ""} ({trip.currency})
          </option>
        ))}
      </select>
    </label>
  );
}
