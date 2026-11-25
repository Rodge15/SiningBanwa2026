import { createAdminClient } from "@/lib/supabase/admin";

// The fixed starter columns of a compensation sheet. Admins can add more.
export const DEFAULT_COMPENSATION_COLUMNS = [
  { id: "product", label: "Cost Product", fixed: true },
  { id: "payment", label: "Payment", fixed: true },
  { id: "status", label: "Status", fixed: true },
  { id: "date_release", label: "Date Release", fixed: true },
  { id: "proof", label: "Proof", fixed: true },
];

// All events, newest first, for the Reports list (each gets a View button).
export async function listEventsForReports() {
  const admin = createAdminClient();
  const { data } = await admin
    .from("events")
    .select("id, title, status, starts_at")
    .order("starts_at", { ascending: false })
    .limit(300);

  return data || [];
}

export async function getEventTitle(eventId) {
  const admin = createAdminClient();
  const { data } = await admin.from("events").select("title").eq("id", eventId).maybeSingle();
  return data?.title || "Event";
}

// Total confirmed sales (revenue) for one event.
export async function getEventSalesTotal(eventId) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("reservations")
    .select("total_amount")
    .eq("event_id", eventId)
    .eq("status", "confirmed");

  return (data || []).reduce((sum, row) => sum + Number(row.total_amount || 0), 0);
}

// The saved compensation sheet, or the default empty one.
export async function getCompensation(eventId) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("event_compensation")
    .select("columns, rows")
    .eq("event_id", eventId)
    .maybeSingle();

  const columns = Array.isArray(data?.columns) && data.columns.length ? data.columns : DEFAULT_COMPENSATION_COLUMNS;
  const rows = Array.isArray(data?.rows) ? data.rows : [];

  return { columns, rows };
}