import { createAdminClient } from "@/lib/supabase/admin";

// Total approved (confirmed) bookings per event, as a map of eventId -> count.
export async function getApprovedBookingCountsByEvent() {
  const admin = createAdminClient();
  const { data } = await admin.from("reservations").select("event_id").eq("status", "confirmed");

  const counts = {};
  for (const row of data || []) {
    if (row.event_id) {
      counts[row.event_id] = (counts[row.event_id] || 0) + 1;
    }
  }
  return counts;
}

// Tickets on a reservation = general-admission count + active seated items.
function ticketsOf(row) {
  const seated = (row.reservation_items || []).filter((item) => !item.released_at).length;
  return (row.ticket_quantity || 0) + seated;
}

// Sales read from the permanent sales_records table, so they survive event
// deletion. `month` (YYYY-MM) filters to one month; blank = all time.
export async function getSalesReport(month = "") {
  const admin = createAdminClient();
  let query = admin.from("sales_records").select("event_title, amount, tickets, sold_at");

  if (/^\d{4}-\d{2}$/.test(month)) {
    const [year, mon] = month.split("-").map(Number);
    const start = `${month}-01T00:00:00Z`;
    const next = mon === 12 ? `${year + 1}-01` : `${year}-${String(mon + 1).padStart(2, "0")}`;
    const end = `${next}-01T00:00:00Z`;
    query = query.gte("sold_at", start).lt("sold_at", end);
  }

  const { data, error } = await query.order("sold_at", { ascending: false });
  const rows = data || [];
  const totalRevenue = rows.reduce((sum, row) => sum + Number(row.amount || 0), 0);
  const totalTickets = rows.reduce((sum, row) => sum + Number(row.tickets || 0), 0);

  const byEvent = new Map();
  for (const row of rows) {
    const key = row.event_title || "Untitled";
    const current = byEvent.get(key) || { title: key, bookings: 0, tickets: 0, revenue: 0 };
    current.bookings += 1;
    current.tickets += Number(row.tickets || 0);
    current.revenue += Number(row.amount || 0);
    byEvent.set(key, current);
  }

  const events = [...byEvent.values()].sort((a, b) => b.revenue - a.revenue);

  return { error, totalRevenue, totalBookings: rows.length, totalTickets, events };
}

// Distinct months (YYYY-MM) that have sales, newest first, for the filter.
export async function getSalesMonths() {
  const admin = createAdminClient();
  const { data } = await admin
    .from("sales_records")
    .select("sold_at")
    .order("sold_at", { ascending: false });

  const months = new Set();
  for (const row of data || []) {
    const date = new Date(row.sold_at);
    if (!Number.isNaN(date.getTime())) {
      months.add(`${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`);
    }
  }
  return [...months];
}

// Reports: counts of reservations by status, payments by status, admitted count,
// and the top events by confirmed bookings.
export async function getReportsOverview() {
  const admin = createAdminClient();

  const [{ data: reservations }, { data: payments }] = await Promise.all([
    admin.from("reservations").select("status, admitted_at, event_title"),
    admin.from("payments").select("status"),
  ]);

  const statusCounts = {};
  const topMap = new Map();
  let admitted = 0;

  for (const row of reservations || []) {
    statusCounts[row.status] = (statusCounts[row.status] || 0) + 1;
    if (row.admitted_at) {
      admitted += 1;
    }
    if (row.status === "confirmed") {
      topMap.set(row.event_title, (topMap.get(row.event_title) || 0) + 1);
    }
  }

  const paymentCounts = {};
  for (const row of payments || []) {
    paymentCounts[row.status] = (paymentCounts[row.status] || 0) + 1;
  }

  const topEvents = [...topMap.entries()]
    .map(([title, count]) => ({ title: title || "Untitled", count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return {
    totalReservations: (reservations || []).length,
    statusCounts,
    paymentCounts,
    admitted,
    topEvents,
  };
}

// Evaluation: per-event performance — fill rate (tickets vs capacity) and
// attendance rate (admitted vs confirmed bookings).
export async function getEvaluation() {
  const admin = createAdminClient();

  const [{ data: events }, { data: reservations }] = await Promise.all([
    admin.from("events").select("id, title, audience_capacity, status"),
    admin
      .from("reservations")
      .select("event_id, total_amount, ticket_quantity, admitted_at, reservation_items(released_at)")
      .eq("status", "confirmed"),
  ]);

  const byEvent = new Map();
  for (const row of reservations || []) {
    const current = byEvent.get(row.event_id) || { bookings: 0, tickets: 0, admitted: 0, revenue: 0 };
    current.bookings += 1;
    current.tickets += ticketsOf(row);
    current.revenue += Number(row.total_amount || 0);
    if (row.admitted_at) {
      current.admitted += 1;
    }
    byEvent.set(row.event_id, current);
  }

  const rows = (events || [])
    .map((event) => {
      const agg = byEvent.get(event.id) || { bookings: 0, tickets: 0, admitted: 0, revenue: 0 };
      const capacity = event.audience_capacity || 0;
      return {
        id: event.id,
        title: event.title,
        status: event.status,
        capacity,
        bookings: agg.bookings,
        tickets: agg.tickets,
        admitted: agg.admitted,
        revenue: agg.revenue,
        fillRate: capacity > 0 ? agg.tickets / capacity : null,
        attendanceRate: agg.bookings > 0 ? agg.admitted / agg.bookings : null,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  return { rows };
}