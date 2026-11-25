"use client";

import { useMemo, useState } from "react";
import { formatPeso } from "@/lib/seatRules";

// Client-side filterable table of approved bookings. `rows` is a plain,
// serializable array built on the server.
export function BookingsTable({ rows }) {
  const [query, setQuery] = useState("");
  const [event, setEvent] = useState("");
  const [admission, setAdmission] = useState("");

  const events = useMemo(() => {
    return [...new Set(rows.map((row) => row.event_title).filter(Boolean))].sort();
  }, [rows]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (event && row.event_title !== event) {
        return false;
      }
      if (admission === "admitted" && !row.admitted) {
        return false;
      }
      if (admission === "not" && row.admitted) {
        return false;
      }
      if (needle) {
        const haystack = `${row.reference} ${row.customer_name} ${row.event_title}`.toLowerCase();
        if (!haystack.includes(needle)) {
          return false;
        }
      }
      return true;
    });
  }, [rows, query, event, admission]);

  const hasFilters = Boolean(query || event || admission);
  const selectClass = "rounded-lg border border-line bg-card px-3 py-2 text-sm outline-none focus:border-brand";

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 sm:flex-row sm:flex-wrap sm:items-end">
        <label className="flex-1 text-sm">
          <span className="text-muted">Search</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Reference, customer, or event"
            className={`mt-1 w-full ${selectClass}`}
          />
        </label>
        <label className="text-sm">
          <span className="text-muted">Event</span>
          <select value={event} onChange={(e) => setEvent(e.target.value)} className={`mt-1 block ${selectClass}`}>
            <option value="">All events</option>
            {events.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="text-muted">Admission</span>
          <select value={admission} onChange={(e) => setAdmission(e.target.value)} className={`mt-1 block ${selectClass}`}>
            <option value="">All</option>
            <option value="admitted">Admitted</option>
            <option value="not">Not yet</option>
          </select>
        </label>
        {hasFilters ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setEvent("");
              setAdmission("");
            }}
            className="inline-flex items-center justify-center rounded-lg border border-line px-4 py-2 text-sm font-medium hover:border-brand"
          >
            Clear
          </button>
        ) : null}
      </div>

      <p className="text-sm text-muted">
        Showing <span className="font-semibold text-foreground">{filtered.length}</span> of {rows.length}{" "}
        {rows.length === 1 ? "booking" : "bookings"}
        {hasFilters ? " (filtered)" : ""}.
      </p>

      <div className="overflow-x-auto rounded-2xl border border-line bg-card">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-background/40 text-xs uppercase tracking-wide text-muted">
              <th className="px-4 py-3 font-medium">Reference</th>
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Tickets</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Approved</th>
              <th className="px-4 py-3 font-medium">Admission</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-muted">
                  No bookings match these filters.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="border-b border-line last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 font-mono font-medium">{row.reference}</td>
                  <td className="px-4 py-3">{row.event_title}</td>
                  <td className="px-4 py-3">{row.customer_name}</td>
                  <td className="px-4 py-3">{row.tickets}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatPeso(row.amount)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-muted">{row.created_at}</td>
                  <td className="px-4 py-3">
                    {row.admitted ? (
                      <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        Admitted
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full border border-stone-200 bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-600">
                        Not yet
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}