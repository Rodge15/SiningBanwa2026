import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingsTable } from "@/components/BookingsTable";
import { bookingReference } from "@/lib/bookingReference";
import { requireRole } from "@/lib/auth";
import { formatManilaDateTime, isUuid } from "@/lib/eventRules";
import { getVisibleEvent } from "@/lib/events";
import { listConfirmedReservations } from "@/lib/paymentQueries";
import { EVENT_MANAGER_ROLES } from "@/lib/roles";

export const metadata = {
  title: "Event bookings | Sining Banwa",
};

function ticketCount(row) {
  return row.ticket_quantity && row.ticket_quantity > 0 ? row.ticket_quantity : 1;
}

async function EventBookings({ params }) {
  await requireRole(EVENT_MANAGER_ROLES);
  const { id } = await params;

  if (!isUuid(id)) {
    notFound();
  }

  const { data: event } = await getVisibleEvent(id);
  const title = event?.title || "Event";

  const { data, error } = await listConfirmedReservations();
  // Only this event's approved bookings.
  const raw = (data || []).filter((row) => row.event_id === id);
  const admitted = raw.filter((row) => row.admitted_at).length;

  const rows = raw.map((row) => ({
    id: row.id,
    reference: bookingReference(row.id),
    event_title: row.event_title || title,
    customer_name: row.customer_name || row.profiles?.full_name || row.profiles?.email || "Customer",
    tickets: ticketCount(row),
    amount: Number(row.total_amount || 0),
    created_at: formatManilaDateTime(row.created_at),
    admitted: Boolean(row.admitted_at),
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-brand">Event bookings</p>
        <h1 className="mt-1 text-3xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-muted">Approved (fully paid) bookings for this event.</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-line bg-card px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted">Total approved</p>
          <p className="mt-0.5 text-2xl font-semibold">{rows.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-card px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted">Checked in</p>
          <p className="mt-0.5 text-2xl font-semibold text-emerald-600">{admitted}</p>
        </div>
        <div className="rounded-xl border border-line bg-card px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted">Not checked in</p>
          <p className="mt-0.5 text-2xl font-semibold text-stone-500">{rows.length - admitted}</p>
        </div>
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
          Bookings could not be loaded.
        </p>
      ) : null}

      <BookingsTable rows={rows} />
    </div>
  );
}

export default function EventBookingsPage({ params }) {
  return (
    <section className="space-y-4">
      <Link href="/events/manage" className="text-sm text-brand hover:underline">
        ← Back to manage events
      </Link>
      <Suspense fallback={<p className="text-sm text-muted">Loading event bookings...</p>}>
        <EventBookings params={params} />
      </Suspense>
    </section>
  );
}