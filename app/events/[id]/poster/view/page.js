import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { buttonClass } from "@/components/formStyles";
import { attachAudience } from "@/lib/audience";
import { getCurrentProfile } from "@/lib/auth";
import { formatManilaDateTime, isUuid } from "@/lib/eventRules";
import { getVisibleEvent } from "@/lib/events";
import { EVENT_MANAGER_ROLES } from "@/lib/roles";
import { formatPeso } from "@/lib/seatRules";

export const metadata = {
  title: "Poster | Sining Banwa",
};

async function PosterView({ params }) {
  await connection();
  const { id } = await params;

  if (!isUuid(id)) {
    notFound();
  }

  const { data, error } = await getVisibleEvent(id);

  if (error || !data?.poster_path) {
    notFound();
  }

  if (data.status !== "published") {
    const { profile } = await getCurrentProfile();

    if (!profile?.is_active || !EVENT_MANAGER_ROLES.includes(profile.role)) {
      notFound();
    }
  }

  const backHref = data.status === "published" ? `/events/${data.id}` : `/events/manage/${data.id}`;
  const backLabel = data.status === "published" ? "Back to event" : "Back to event editor";

  // Live availability + showtimes for this event (best-effort).
  let availability = null;
  try {
    const audience = await attachAudience([data]);
    availability = audience.events?.[0]?.availability || null;
  } catch {
    availability = null;
  }
  const showings = availability?.showings || [];
  const isGeneral = data.admission_type === "general";

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={backHref} className="text-sm text-brand hover:underline">
          {backLabel}
        </Link>
        <Link href={backHref} className={buttonClass} aria-label="Close poster preview">
          Close
        </Link>
      </div>

      <figure className="overflow-hidden rounded-2xl border border-line bg-card shadow-sm">
        {/* The poster route checks access. next/image could cache a private poster. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/events/${data.id}/poster`} alt={`${data.title} poster`} className="max-h-[70vh] w-full object-contain" />
        <figcaption className="px-4 py-3 text-sm text-muted">{data.title}</figcaption>
      </figure>

      {/* What is available for this event. */}
      <div className="space-y-3 rounded-2xl border border-line bg-card p-5">
        <h2 className="text-lg font-semibold">What&apos;s available</h2>

        <div className="flex flex-wrap gap-2 text-sm">
          <span className="rounded-full border border-line bg-background px-3 py-1">
            {isGeneral ? "General admission" : "Reserved seating"}
          </span>
          {isGeneral ? (
            <span className="rounded-full border border-line bg-background px-3 py-1">
              Ticket price: {formatPeso(data.ticket_price)}
            </span>
          ) : null}
          {availability && !availability.layoutMissing && availability.capacity > 0 ? (
            <>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
                {availability.remaining} available
              </span>
              <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-semibold text-blue-700">
                {availability.booked ?? 0} booked
              </span>
              <span className="rounded-full border border-line bg-stone-100 px-3 py-1 font-semibold text-stone-600">
                {availability.capacity} total
              </span>
            </>
          ) : (
            <span className="rounded-full border border-line bg-background px-3 py-1 text-muted">
              Availability will show once seats or tickets are set up.
            </span>
          )}
        </div>

        <div>
          <h3 className="text-sm font-semibold">
            {showings.length} {showings.length === 1 ? "showtime" : "showtimes"}
          </h3>
          {showings.length > 0 ? (
            <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
              {showings.map((showing) => (
                <li key={showing.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <span>{formatManilaDateTime(showing.startsAt)}</span>
                  {typeof showing.remaining === "number" ? (
                    <span className={`text-xs font-semibold ${showing.full ? "text-red-600" : "text-emerald-600"}`}>
                      {showing.full ? "Full" : `${showing.remaining} left`}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-muted">
              Showtime: {formatManilaDateTime(data.starts_at)}
            </p>
          )}
        </div>

        {data.status === "published" ? (
          <div className="flex flex-wrap gap-2 pt-1">
            <Link href={`/events/${data.id}`} className={buttonClass}>
              Book now
            </Link>
            <Link
              href={`/events/${data.id}/feedback`}
              className="inline-flex items-center justify-center rounded-lg border border-line px-4 py-2 font-medium hover:border-brand"
            >
              Feedback
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default function PosterViewPage({ params }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading poster...</p>}>
      <PosterView params={params} />
    </Suspense>
  );
}