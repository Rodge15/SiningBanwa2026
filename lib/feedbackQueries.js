import { createAdminClient } from "@/lib/supabase/admin";

// The one feedback row a customer left for a reservation (null if none yet).
// Used to pre-fill / show "already submitted" on the reservation page.
export async function getMyFeedback(reservationId) {
  if (!reservationId) {
    return null;
  }
  const admin = createAdminClient();
  const { data } = await admin
    .from("event_feedback")
    .select("id, rating, comment, created_at")
    .eq("reservation_id", reservationId)
    .maybeSingle();
  return data || null;
}

// Per-event feedback summary for the Feedback Review list: count + average,
// newest activity first. Events whose record was deleted keep their title but
// have no id (so no detail link).
export async function getFeedbackOverview() {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("event_feedback")
    .select("event_id, event_title, rating, created_at")
    .order("created_at", { ascending: false });

  const rows = data || [];
  const map = new Map();
  for (const row of rows) {
    const key = row.event_id || `title:${row.event_title || "Event"}`;
    const current = map.get(key) || {
      id: row.event_id || null,
      title: row.event_title || "Event",
      count: 0,
      sum: 0,
      lastAt: row.created_at,
    };
    current.count += 1;
    current.sum += Number(row.rating || 0);
    if (!current.lastAt || new Date(row.created_at) > new Date(current.lastAt)) {
      current.lastAt = row.created_at;
    }
    map.set(key, current);
  }

  const events = [...map.values()]
    .map((event) => ({
      id: event.id,
      title: event.title,
      count: event.count,
      average: event.count ? event.sum / event.count : 0,
      lastAt: event.lastAt,
    }))
    .sort((a, b) => new Date(b.lastAt) - new Date(a.lastAt));

  return { error, events };
}

// All feedback for one event, newest first, plus a summary (count + average).
export async function getEventFeedback(eventId) {
  const admin = createAdminClient();

  const [{ data: event }, { data, error }] = await Promise.all([
    admin.from("events").select("id, title").eq("id", eventId).maybeSingle(),
    admin
      .from("event_feedback")
      .select("id, event_title, customer_name, rating, comment, created_at")
      .eq("event_id", eventId)
      .order("created_at", { ascending: false }),
  ]);

  const rows = data || [];
  const count = rows.length;
  const average = count > 0 ? rows.reduce((sum, row) => sum + Number(row.rating || 0), 0) / count : 0;

  // Title: prefer the live event, else the title stored on the feedback (event deleted).
  const title = event?.title || rows[0]?.event_title || "Event";

  return { error, title, count, average, rows };
}