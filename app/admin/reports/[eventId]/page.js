import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CompensationSheet } from "@/components/CompensationSheet";
import { requireRole } from "@/lib/auth";
import {
  getCompensation,
  getEventSalesTotal,
  getEventTitle,
} from "@/lib/compensationQueries";
import { isUuid } from "@/lib/eventRules";
import { ADMIN_ROLES } from "@/lib/roles";

export const metadata = {
  title: "Compensation | Sining Banwa",
};

async function Compensation({ params }) {
  await requireRole(ADMIN_ROLES);
  await connection();

  const { eventId } = await params;

  if (!isUuid(eventId)) {
    notFound();
  }

  const [title, totalSales, sheet] = await Promise.all([
    getEventTitle(eventId),
    getEventSalesTotal(eventId),
    getCompensation(eventId),
  ]);

  return (
    <div className="space-y-6">
      <Link href="/admin/reports" className="text-sm text-brand hover:underline">
        &larr; Back to reports
      </Link>

      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-brand">Production compensation</p>
        <h1 className="mt-1 text-2xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-muted">
          Record the production costs. Edit cells, add rows or columns, save, and download as Excel.
        </p>
      </div>

      <CompensationSheet
        eventId={eventId}
        eventTitle={title}
        initialColumns={sheet.columns}
        initialRows={sheet.rows}
        totalSales={totalSales}
      />
    </div>
  );
}

export default function CompensationPage({ params }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading compensation...</p>}>
      <Compensation params={params} />
    </Suspense>
  );
}