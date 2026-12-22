import { reservationStatusLabel } from "@/lib/reservationRules";

const TONES = {
  awaiting_payment: "border-amber-200 bg-amber-50 text-amber-900",
  payment_verification: "border-amber-200 bg-amber-50 text-amber-900",
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-900",
  rejected: "border-red-200 bg-red-50 text-red-900",
  pending: "border-amber-200 bg-amber-50 text-amber-900",
  cancelled: "border-line bg-card text-muted",
  expired: "border-line bg-card text-muted",
};

const CHECKED_IN_TONE = "border-emerald-300 bg-emerald-100 text-emerald-900";

// `admitted` overrides the label to "Checked In" (used once a booking is scanned at the door).
export function ReservationStatusBadge({ status, admitted = false, className = "" }) {
  const label = admitted ? "Checked In" : reservationStatusLabel(status);
  const tone = admitted ? CHECKED_IN_TONE : TONES[status] || "border-line bg-card text-muted";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tone} ${className}`}>
      <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}