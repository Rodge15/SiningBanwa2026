import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { formatManilaDateTime } from "@/lib/eventRules";
import { getFeedbackOverview } from "@/lib/feedbackQueries";
import { EVENT_MANAGER_ROLES } from "@/lib/roles";

export const metadata = {
  title: "Feedback review | Sining Banwa",
};

function Stars({ rating }) {
  const full = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className="text-amber-500" aria-label={`${rating} out of 5`}>
      {"★".repeat(full)}
      <span className="text-line">{"★".repeat(5 - full)}</span>
    </span>
  );
}

async function FeedbackReview() {
  await requireRole(EVENT_MANAGER_ROLES);
  await connection();

  const { error, events } = await getFeedbackOverview();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-brand">Feedback review</p>
        <h1 className="mt-1 text-3xl font-semibold">Customer feedback</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Ratings and comments customers left after their bookings were confirmed. Open an event to read
          every response.
        </p>
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
          Feedback could not be loaded.
        </p>
      ) : null}

      {events.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-card px-4 py-8 text-center text-sm text-muted">
          No customer feedback yet.
        </p>
      ) : (
        <div className="space-y-3">
          {events.map((event) => {
            const body = (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold">{event.title}</h2>
                  <span className="flex items-center gap-2 text-sm">
                    <span className="font-semibold">{event.average.toFixed(1)}</span>
                    <Stars rating={event.average} />
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {event.count} {event.count === 1 ? "response" : "responses"} · latest{" "}
                  {formatManilaDateTime(event.lastAt)}
                  {event.id ? "" : " · event deleted"}
                </p>
              </>
            );

            return event.id ? (
              <Link
                key={event.id}
                href={`/admin/evaluation/${event.id}`}
                className="block rounded-2xl border border-line bg-card p-5 hover:border-brand"
              >
                {body}
                <p className="mt-2 text-sm font-medium text-brand">View responses →</p>
              </Link>
            ) : (
              <div key={event.title} className="rounded-2xl border border-line bg-card p-5">
                {body}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function FeedbackReviewPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading feedback...</p>}>
      <FeedbackReview />
    </Suspense>
  );
}