"use client";

import { useMemo, useState } from "react";
import { reviewPayment } from "@/app/actions/payments";
import { Barcode } from "@/components/Barcode";
import { SubmitButton } from "@/components/SubmitButton";
import { fieldClass } from "@/components/formStyles";
import { formatPeso } from "@/lib/seatRules";

const PAGE_SIZE = 10;

export function PaymentsReview({ payments }) {
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState("");
  const [page, setPage] = useState(1);

  const methods = useMemo(() => {
    const seen = new Map();
    for (const payment of payments) {
      if (payment.method && !seen.has(payment.method)) {
        seen.set(payment.method, payment.methodLabel);
      }
    }
    return [...seen.entries()];
  }, [payments]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return payments.filter((payment) => {
      if (method && payment.method !== method) {
        return false;
      }
      if (needle) {
        const haystack = `${payment.reference} ${payment.reference_number} ${payment.methodLabel}`.toLowerCase();
        if (!haystack.includes(needle)) {
          return false;
        }
      }
      return true;
    });
  }, [payments, query, method]);

  const hasFilters = Boolean(query || method);
  const selectClass = "rounded-lg border border-line bg-card px-3 py-2 text-sm outline-none focus:border-brand";

 
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(start, start + PAGE_SIZE);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 sm:flex-row sm:flex-wrap sm:items-end">
        <label className="flex-1 text-sm">
          <span className="text-muted">Search</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Booking reference or customer payment ref"
            className={`mt-1 w-full ${selectClass}`}
          />
        </label>
        <label className="text-sm">
          <span className="text-muted">Method</span>
          <select value={method} onChange={(e) => setMethod(e.target.value)} className={`mt-1 block ${selectClass}`}>
            <option value="">All methods</option>
            {methods.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {hasFilters ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setMethod("");
            }}
            className="inline-flex items-center justify-center rounded-lg border border-line px-4 py-2 text-sm font-medium hover:border-brand"
          >
            Clear
          </button>
        ) : null}
      </div>

      <p className="text-sm text-muted">
        Showing <span className="font-semibold text-foreground">{filtered.length}</span> of {payments.length}{" "}
        waiting for review{hasFilters ? " (filtered)" : ""}.
      </p>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-card px-4 py-8 text-center text-sm text-muted">
          No payments match these filters.
        </p>
      ) : null}

      {pageRows.map((payment) => (
        <article key={payment.id} className="rounded-2xl border border-line bg-card p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Waiting for review
                </span>
                <span className="text-xs text-muted">Submitted {payment.submitted_at}</span>
              </div>

              <p className="mt-3 text-xs font-medium uppercase tracking-wide text-brand">Booking reference</p>
              <p className="font-mono text-xl font-semibold tracking-wider">{payment.reference}</p>

              <p className="mt-2 text-lg font-semibold">
                {formatPeso(payment.amount)} · {payment.methodLabel}
              </p>
              <p className="text-sm text-muted">
                Payment ref from customer:{" "}
                <span className="font-mono text-foreground">{payment.reference_number}</span>
              </p>
              <p className="mt-2">
                <a
                  href={`/payments/proof/${payment.id}`}
                  className="text-sm font-medium text-brand hover:underline"
                >
                  View payment screenshot
                </a>
              </p>
            </div>

            <div className="rounded-lg border border-line bg-white p-2 sm:w-56">
              <Barcode value={payment.reference} height={48} className="w-full" />
              <p className="mt-1 text-center font-mono text-xs tracking-[0.2em] text-stone-800">
                {payment.reference}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
            <form action={reviewPayment}>
              <input type="hidden" name="paymentId" value={payment.id} />
              <input type="hidden" name="decision" value="verified" />
              <SubmitButton pendingLabel="Approving…">Approve</SubmitButton>
            </form>
            <form action={reviewPayment} className="flex flex-1 flex-wrap items-center gap-2">
              <input type="hidden" name="paymentId" value={payment.id} />
              <input type="hidden" name="decision" value="rejected" />
              <input
                name="note"
                placeholder="Reason for rejecting (optional)"
                className={`${fieldClass} flex-1 sm:max-w-xs`}
                maxLength={200}
              />
              <SubmitButton
                base="rounded-lg border border-line px-4 py-2 text-sm font-medium hover:border-brand"
                pendingLabel="Rejecting…"
              >
                Reject
              </SubmitButton>
            </form>
          </div>
        </article>
      ))}

      {totalPages > 1 ? (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium hover:border-brand disabled:opacity-40"
          >
            ← Previous
          </button>
          <span className="text-sm text-muted">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium hover:border-brand disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      ) : null}
    </div>
  );
}