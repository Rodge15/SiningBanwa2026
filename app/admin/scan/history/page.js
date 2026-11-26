import { connection } from "next/server";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { formatManilaDateTime } from "@/lib/eventRules";
import { getAdmissionHistory } from "@/lib/admissionQueries";
import { ADMISSION_ROLES } from "@/lib/roles";

export const metadata = {
  title: "Scan history | Sining Banwa",
};

async function History() {
  await requireRole(ADMISSION_ROLES);
  await connection();

  const { error, events, total } = await getAdmissionHistory();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-brand">Venue</p>
        <h1 className="mt-1 text-3xl font-semibold">Scan history per event</h1>
        <p className="mt-2 text-sm text-muted">
          Every booking admitted at the entrance, grouped by event. {total} scanned in all.
        </p>
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
          Scan history could not be loaded.
        </p>
      ) : null}

      {events.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-card px-4 py-8 text-center text-sm text-muted">
          No bookings have been scanned yet.
        </p>
      ) : (
        <div className="space-y-6">
          {events.map((event) => (
            <section key={event.id || event.title} className="rounded-2xl border border-line bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                <h2 className="text-lg font-semibold">{event.title}</h2>
                <span className="text-sm text-muted">
                  {event.count} {event.count === 1 ? "scan" : "scans"} · {event.tickets}{" "}
                  {event.tickets === 1 ? "ticket" : "tickets"}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-background/40 text-xs uppercase tracking-wide text-muted">
                      <th className="px-4 py-2 font-medium">Reference</th>
                      <th className="px-4 py-2 font-medium">Customer</th>
                      <th className="px-4 py-2 font-medium">Tickets</th>
                      <th className="px-4 py-2 font-medium">Admitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {event.scans.map((scan) => (
                      <tr key={scan.id} className="border-b border-line last:border-0">
                        <td className="whitespace-nowrap px-4 py-2 font-mono font-medium">{scan.reference}</td>
                        <td className="px-4 py-2">{scan.name}</td>
                        <td className="px-4 py-2">{scan.tickets}</td>
                        <td className="whitespace-nowrap px-4 py-2 text-muted">
                          {formatManilaDateTime(scan.admittedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ScanHistoryPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading scan history...</p>}>
      <History />
    </Suspense>
  );
}