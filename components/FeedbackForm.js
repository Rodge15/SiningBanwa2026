import { submitFeedback } from "@/app/actions/feedback";
import { SubmitButton } from "@/components/SubmitButton";

const RATINGS = [
  { value: 5, label: "5 — Excellent" },
  { value: 4, label: "4 — Very good" },
  { value: 3, label: "3 — Good" },
  { value: 2, label: "2 — Fair" },
  { value: 1, label: "1 — Poor" },
];

// Feedback form shown on a confirmed reservation. `existing` pre-fills the form
// when the customer has already left feedback (they can update it).
export function FeedbackForm({ reservationId, existing }) {
  return (
    <section className="space-y-3 rounded-2xl border border-line bg-card p-5">
      <div>
        <h2 className="text-lg font-semibold">
          {existing ? "Your feedback" : "Share your feedback"}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {existing
            ? "Thanks for rating this event. You can update your feedback below."
            : "How was the event? Your rating and comments help us improve."}
        </p>
      </div>

      <form action={submitFeedback} className="space-y-3">
        <input type="hidden" name="reservationId" value={reservationId} />

        <div>
          <label htmlFor="rating" className="mb-1 block text-sm font-medium">
            Rating
          </label>
          <select
            id="rating"
            name="rating"
            defaultValue={existing?.rating || 5}
            className="w-full rounded-lg border border-line bg-background px-3 py-2 text-sm"
          >
            {RATINGS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="comment" className="mb-1 block text-sm font-medium">
            Comments <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="comment"
            name="comment"
            rows={4}
            maxLength={2000}
            defaultValue={existing?.comment || ""}
            placeholder="What did you enjoy? What could be better?"
            className="w-full rounded-lg border border-line bg-background px-3 py-2 text-sm"
          />
        </div>

        <SubmitButton pendingLabel="Saving…">
          {existing ? "Update feedback" : "Submit feedback"}
        </SubmitButton>
      </form>
    </section>
  );
}