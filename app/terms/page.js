import Link from "next/link";
import { SYSTEM_NAME } from "@/lib/branding";

export const metadata = {
  title: "Terms and Conditions | Sining Banwa",
};

export default function TermsPage() {
  return (
    <section className="mx-auto w-full max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Terms and Conditions</h1>
        <p className="mt-2 text-sm text-muted">{SYSTEM_NAME}</p>
      </div>

      <div className="space-y-5 text-sm leading-6">
        <section className="space-y-1">
          <h2 className="text-base font-semibold">1. Accounts</h2>
          <p>
            You agree to provide accurate information when registering and to keep your login details
            private. You are responsible for all activity under your account. Accounts may be suspended
            for misuse or fraudulent bookings.
          </p>
        </section>

        <section className="space-y-1">
          <h2 className="text-base font-semibold">2. Reservations and seat holds</h2>
          <p>
            Selecting seats places a temporary hold on them. The hold lasts for a limited time (currently
            5 minutes). If payment is not submitted before the hold expires, the seats are released and
            made available to other customers, and your booking becomes unsuccessful.
          </p>
        </section>

        <section className="space-y-1">
          <h2 className="text-base font-semibold">3. Payment and confirmation</h2>
          <p>
            Payments are made through the posted GCash or bank details. A booking is only
            <strong> Fully Paid</strong> once a staff member has verified your payment proof. Submitting a
            proof does not guarantee a seat until it is verified. Online booking closes at the cut-off
            time shown for each show so that walk-in customers can be accommodated.
          </p>
        </section>

        <section className="space-y-1">
          <h2 className="text-base font-semibold">4. Admission</h2>
          <p>
            Each confirmed booking has a unique reference and barcode. Present it at the entrance, where
            it will be scanned once for admission. A booking already checked in cannot be reused.
          </p>
        </section>

        <section className="space-y-1">
          <h2 className="text-base font-semibold">5. Cancellations and refunds</h2>
          <p>
            Refund and cancellation requests are handled by the organizer on a case-by-case basis. Expired
            or cancelled holds are not charged.
          </p>
        </section>

        <section className="space-y-1">
          <h2 className="text-base font-semibold">6. Data privacy</h2>
          <p>
            Your name, contact number, and email are collected only to manage your bookings and send
            booking notifications by email and SMS, in line with the Data Privacy Act of 2012 (RA 10173).
            Your information is not sold or shared beyond what is needed to operate this system.
          </p>
        </section>

        <section className="space-y-1">
          <h2 className="text-base font-semibold">7. Changes</h2>
          <p>
            The organizer may update these terms or event details. Continued use of the system means you
            accept the current terms.
          </p>
        </section>
      </div>

      <p className="text-sm">
        <Link href="/signup" className="text-brand hover:underline">
          ← Back to sign up
        </Link>
      </p>
    </section>
  );
}