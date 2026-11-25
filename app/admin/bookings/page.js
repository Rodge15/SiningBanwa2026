import Link from "next/link";
import { Suspense } from "react";
import { BookingsTable } from "@/components/BookingsTable";
import { bookingReference } from "@/lib/bookingReference";
import { requireRole } from "@/lib/auth";
import { formatManilaDateTime } from "@/lib/eventRules";
import { listConfirmedReservations } from "@/lib/paymentQueries";
import { EVENT_MANAGER_ROLES } from "@/lib/roles";

export const metadata = {
  title: "Approved bookings | Sining Banwa",
};

function ticketCount(row) {
  return row.ticket_quantity && row.ticket_quantity > 0 ? row.ticket_quantity : 1;
}

async function BookingsList() {
  await requireRole(EVENT_MANAGER_ROLES);
  const { data, error } = await listConfirmedReservations();
  const raw = data || [];
  const admitted = raw.filter((row) => row.admitted_at).length;

  // Build a plain, serializable list for the client-side filter table.
  const rows = raw.map((row) => ({
    id: row.id,
    reference: bookingReference(row.id),
    event_title: row.event_title || "Event",
    customer_name: row.customer_name || row.profiles?.full_name || row.profiles?.email || "Customer",
    tickets: ticketCount(row),
    amount: Number(row.total_amount || 0),
    created_at: formatManilaDateTime(row.created_at),
    admitted: Boolean(row.admitted_at),
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-brand">Staff</p>
        <h1 className="mt-1 text-3xl font-semibold">Approved bookings</h1>
        <p className="mt-2 text-sm text-muted">
          Every booking you confirmed. Scanning a barcode at the entrance marks it admitted.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-line bg-card px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted">Approved</p>
          <p className="mt-0.5 text-2xl font-semibold">{rows.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-card px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted">Admitted</p>
          <p className="mt-0.5 text-2xl font-semibold text-emerald-600">{admitted}</p>
        </div>
        <div className="rounded-xl border border-line bg-card px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted">Not yet in</p>
          <p className="mt-0.5 text-2xl font-semibold text-stone-500">{rows.length - admitted}</p>
        </div>
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
          Approved bookings could not be loaded.
        </p>
      ) : null}

      <BookingsTable rows={rows} />
    </div>
  );
}

export default function ApprovedBookingsPage() {
  return (
    <section className="space-y-4">
      <Link href="/admin/payments" className="text-sm text-brand hover:underline">
        Back to payments
      </Link>
      <Suspense fallback={<p className="text-sm text-muted">Loading approved bookings...</p>}>
        <BookingsList />
      </Suspense>
    </section>
  );
}