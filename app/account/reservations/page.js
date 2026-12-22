import Link from "next/link";
import { Suspense } from "react";
import { QueryMessage } from "@/components/QueryMessage";
import { requireRole } from "@/lib/auth";
import { formatManilaDateTime } from "@/lib/eventRules";
import { formatPeso } from "@/lib/seatRules";
import { ReservationStatusBadge } from "@/components/ReservationStatusBadge";
import { isMissingReservationSetup, listMyReservations, reservationSetupMessage } from "@/lib/reservations";
import { ROLES } from "@/lib/roles";

export const metadata = {
  title: "My bookings | Sining Banwa",
};

function TabLink({ href, active, children }) {
  return (
    <Link
      href={href}
      className={`rounded-lg border px-4 py-2 text-sm font-medium ${
        active ? "border-brand bg-brand text-white" : "border-line bg-card hover:border-brand"
      }`}
    >
      {children}
    </Link>
  );
}

function ReservationItem({ reservation }) {
  return (
    <li>
      <Link
        href={`/account/reservations/${reservation.id}`}
        className="block rounded-2xl border border-line bg-card p-4 shadow-sm hover:border-brand"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">{reservation.eventTitle}</span>
          <ReservationStatusBadge status={reservation.status} />
        </div>
        <span className="mt-1 block text-sm text-muted">
          {formatPeso(reservation.totalAmount)} · {formatManilaDateTime(reservation.createdAt)}
        </span>
      </Link>
    </li>
  );
}

async function ReservationList({ searchParams }) {
  const { user } = await requireRole(ROLES);
  const params = await searchParams;
  const tab = params?.tab === "tickets" ? "tickets" : "bookings";

  const { data, error } = await listMyReservations(user.id);
  const rows = data || [];

  // Confirmed (Fully Paid) bookings become "My Tickets"; everything still in
  // progress stays under "My Bookings".
  const tickets = rows.filter((row) => row.status === "confirmed");
  const bookings = rows.filter((row) => row.status !== "confirmed");
  const shown = tab === "tickets" ? tickets : bookings;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-brand">Customer</p>
        <h1 className="mt-1 text-3xl font-semibold">{tab === "tickets" ? "My Tickets" : "My Bookings"}</h1>
        <p className="mt-2 text-sm text-muted">
          {tab === "tickets"
            ? "Bookings that are fully paid and confirmed. Show the reference or barcode at the entrance."
            : "Holds and payments still in progress. Once a booking is confirmed it moves to My Tickets."}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <TabLink href="/account/reservations" active={tab === "bookings"}>
          My Bookings ({bookings.length})
        </TabLink>
        <TabLink href="/account/reservations?tab=tickets" active={tab === "tickets"}>
          My Tickets ({tickets.length})
        </TabLink>
      </div>

      <Suspense fallback={null}>
        <QueryMessage searchParams={searchParams} />
      </Suspense>

      {error ? (
        <p className="text-sm text-red-900">
          {isMissingReservationSetup(error) ? reservationSetupMessage() : "Bookings could not be loaded."}
        </p>
      ) : null}

      {!error && shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-card px-4 py-8 text-sm text-muted">
          {tab === "tickets"
            ? "You have no confirmed tickets yet."
            : "You have no bookings in progress."}
        </p>
      ) : null}

      <ul className="space-y-3">
        {shown.map((reservation) => (
          <ReservationItem key={reservation.id} reservation={reservation} />
        ))}
      </ul>
    </section>
  );
}

export default function ReservationsPage({ searchParams }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading your bookings...</p>}>
      <ReservationList searchParams={searchParams} />
    </Suspense>
  );
}