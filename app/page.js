import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { EventCard } from "@/components/EventCard";
import { buttonClass } from "@/components/formStyles";
import { attachAudience } from "@/lib/audience";
import { listPublishedEvents } from "@/lib/events";
import { SYSTEM_NAME } from "@/lib/branding";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";
import { isEventEnded } from "@/lib/eventRules";

export const metadata = {
  title: SYSTEM_NAME,
};

const PREVIEW_COUNT = 4;

async function EventPreview() {
  // Reads published events live per request, so this part is dynamic.
  await connection();

  if (!getPublicSupabaseEnv().configured) {
    return null;
  }

  const listed = await listPublishedEvents();
  if (listed.error) {
    return null;
  }

  const audience = await attachAudience(listed.data);
  // Home shows only upcoming shows (not ones that have already ended).
  const data = (audience.events || listed.data || [])
    .filter((event) => !isEventEnded(event))
    .slice(0, PREVIEW_COUNT);

  if (data.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-card px-4 py-8 text-sm text-muted">
        No upcoming events right now. Please check back soon.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        {data.map((event) => (
          <EventCard key={event.id} event={event} href={`/events/${event.id}`} />
        ))}
      </div>
      <div className="flex justify-center">
        <Link href="/events" className={buttonClass}>
          View More Events
        </Link>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-10">
        <h1 className="max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">{SYSTEM_NAME}</h1>
        <p className="mt-4 max-w-2xl leading-7 text-muted">
          Reserve seats for Sining Banwa events, pay, and receive your booking confirmation by email and
          SMS.
        </p>

      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Events</h2>
        <Suspense fallback={<p className="text-sm text-muted">Loading events...</p>}>
          <EventPreview />
        </Suspense>
      </section>
    </div>
  );
}