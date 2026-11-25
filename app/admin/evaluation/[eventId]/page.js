import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { isUuid, formatManilaDateTime } from "@/lib/eventRules";
import { getEventFeedback } from "@/lib/feedbackQueries";
import { EVENT_MANAGER_ROLES } from "@/lib/roles";

export const metadata = {
  title: "Customer feedback | Sining Banwa",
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

async function Feedback({ eventId }) {
  await requireRole(EVENT_MANAGER_ROLES);
  await connection();

  if (!isUuid(eventId)) {
    notFound();
  }

  const { error, title, count, average, rows } = await getEventFeedback(eventId);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/feedback" className="text-sm text-brand hover:underline">
          ← Back to feedback review
        </Link>
        <p className="mt-3 text-sm font-medium uppercase tracking-wide text-brand">Customer feedback</p>
        <h1 className="mt-1 text-3xl font-semibold">{title}</h1>
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
          Feedback could not be loaded.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-card px-4 py-4">
          <p className="text-xs uppercase tracking-wide text-muted">Responses</p>
          <p className="mt-1 text-2xl font-semibold">{count}</p>
        </div>
        <div className="rounded-2xl border border-line bg-card px-4 py-4">
          <p className="text-xs uppercase tracking-wide text-muted">Average rating</p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-semibold">
            {count > 0 ? average.toFixed(1) : "—"}
            {count > 0 ? <Stars rating={average} /> : null}
          </p>
        </div>
      </div>

      {count === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-card px-4 py-8 text-center text-sm text-muted">
          No customer feedback for this event yet.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <article key={row.id} className="rounded-2xl border border-line bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{row.customer_name}</p>
                <Stars rating={row.rating} />
              </div>
              {row.comment ? (
                <p className="mt-2 whitespace-pre-wrap text-sm">{row.comment}</p>
              ) : (
                <p className="mt-2 text-sm italic text-muted">No comment left.</p>
              )}
              <p className="mt-2 text-xs text-muted">{formatManilaDateTime(row.created_at)}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default async function EventFeedbackPage({ params }) {
  const { eventId } = await params;
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading feedback...</p>}>
      <Feedback eventId={eventId} />
    </Suspense>
  );
}