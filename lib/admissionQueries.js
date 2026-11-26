import { bookingReference } from "@/lib/bookingReference";
import { createAdminClient } from "@/lib/supabase/admin";

// History of admitted (scanned) bookings, grouped per event, newest scan first.
// Used by the venue/staff "Scan history per event" page.
export async function getAdmissionHistory(limit = 500) {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("reservations")
    .select(
      "id, event_id, event_title, customer_name, ticket_quantity, admitted_at, profiles:customer_id(full_name, email)",
    )
    .not("admitted_at", "is", null)
    .order("admitted_at", { ascending: false })
    .limit(limit);

  const rows = data || [];
  const map = new Map();

  for (const row of rows) {
    const key = row.event_id || `title:${row.event_title || "Event"}`;
    const group = map.get(key) || { id: row.event_id || null, title: row.event_title || "Event", scans: [] };
    group.scans.push({
      id: row.id,
      reference: bookingReference(row.id),
      name: row.customer_name || row.profiles?.full_name || row.profiles?.email || "Customer",
      tickets: row.ticket_quantity && row.ticket_quantity > 0 ? row.ticket_quantity : 1,
      admittedAt: row.admitted_at,
    });
    map.set(key, group);
  }

  const events = [...map.values()].map((group) => ({
    ...group,
    count: group.scans.length,
    tickets: group.scans.reduce((sum, scan) => sum + scan.tickets, 0),
  }));

  // Most recently active events first.
  events.sort((a, b) => new Date(b.scans[0]?.admittedAt || 0) - new Date(a.scans[0]?.admittedAt || 0));

  return { error, events, total: rows.length };
}