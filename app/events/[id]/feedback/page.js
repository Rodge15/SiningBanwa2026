import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatManilaDateTime, isUuid } from "@/lib/eventRules";
import { getEventFeedback } from "@/lib/feedbackQueries";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";

export const metadata = {
  title: "Event feedback | Sining Banwa",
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

async function PublicFeedback({ params }) {
  await connection();
  const { id } = await params;

  if (!isUuid(id)) {
    notFound();
  }

  if (!getPublicSupabaseEnv().configured) {
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
        Supabase is not connected yet.
      </p>
    );
  }

  const { error, title, count, average, rows } = await getEventFeedback(id);

  return (
    <section className="space-y-5">
      <Link
        href={`/events/${id}`}
        className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-muted transition hover:border-brand hover:text-brand"
      >
        <span aria-hidden="true">&larr;</span> Back to event
      </Link>

      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-brand">Customer feedback</p>
        <h1 className="mt-1 text-3xl font-semibold">{title}</h1>
        {count > 0 ? (
          <p className="mt-2 flex items-center gap-2 text-sm">
            <span className="text-lg font-semibold">{average.toFixed(1)}</span>
            <Stars rating={average} />
            <span className="text-muted">
              · {count} {count === 1 ? "review" : "reviews"}
            </span>
          </p>
        ) : null}
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
          Feedback could not be loaded.
        </p>
      ) : null}

      {count === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-card px-4 py-8 text-center text-sm text-muted">
          No feedback yet for this event. Feedback appears here after attendees rate a confirmed booking.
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
              ) : null}
              <p className="mt-2 text-xs text-muted">{formatManilaDateTime(row.created_at)}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function EventFeedbackPublicPage({ params }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading feedback...</p>}>
      <PublicFeedback params={params} />
    </Suspense>
  );
}