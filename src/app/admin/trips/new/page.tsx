import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { listTrips } from "@/lib/data";
import { countSampleOrders } from "@/lib/sample-data";
import { AdminShell } from "@/components/admin/AdminShell";
import { TripForm } from "@/components/admin/TripForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buat trip",
  robots: { index: false, follow: false },
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function defaultDates() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() + 1, 10);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 18);
  const deadline = new Date(start);
  deadline.setDate(deadline.getDate() - 7);
  deadline.setHours(23, 59, 0, 0);
  return {
    start: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`,
    end: `${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}`,
    deadline: `${deadline.getFullYear()}-${pad(deadline.getMonth() + 1)}-${pad(deadline.getDate())}T${pad(deadline.getHours())}:${pad(deadline.getMinutes())}`,
  };
}

export default async function NewTripPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin");

  const [trips, sampleCount] = await Promise.all([listTrips(), countSampleOrders()]);
  const dates = defaultDates();

  return (
    <AdminShell
      title="Buat trip baru"
      subtitle="Atur tujuan, tanggal belanja, kurs, dan markup jasa titip. Setelah tersimpan, kamu bisa menambah katalog khusus trip ini."
      trips={trips}
      tripId={null}
      basePath="/admin/trips"
      active="trip"
      email={session.email}
      sampleCount={sampleCount}
    >
      <div className="mx-auto max-w-3xl">
        <Link href="/admin/trips" className="text-xs font-bold text-brand-700 hover:text-brand-800">
          ← Kembali ke daftar trip
        </Link>
        <div className="mt-3">
          <TripForm defaultStart={dates.start} defaultEnd={dates.end} defaultDeadline={dates.deadline} />
        </div>
      </div>
    </AdminShell>
  );
}
