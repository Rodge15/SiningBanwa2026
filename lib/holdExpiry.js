import { createAdminClient } from "@/lib/supabase/admin";
import { sendSms } from "@/lib/sms";

// Finds holds that have expired and haven't been notified yet, and sends each
// customer a one-time SMS that their booking expired and the seats were
// released. Best-effort: it never throws, so it can't break the release sweep.
// The `expiry_notified_at` column (migration 20261221120000) guarantees a
// customer is told at most once, even if this runs many times.
export async function notifyExpiredHolds(limit = 25) {
  try {
    const admin = createAdminClient();
    const nowIso = new Date().toISOString();

    const { data } = await admin
      .from("reservations")
      .select("id, customer_id, event_title")
      .lt("hold_expires_at", nowIso)
      .in("status", ["expired", "awaiting_payment", "pending"])
      .is("expiry_notified_at", null)
      .limit(limit);

    let sent = 0;

    for (const row of data || []) {
      // Mark first so a slow or failed SMS can never cause a second message.
      await admin.from("reservations").update({ expiry_notified_at: nowIso }).eq("id", row.id);

      if (!row.customer_id) {
        continue;
      }

      const { data: profile } = await admin
        .from("profiles")
        .select("phone")
        .eq("id", row.customer_id)
        .maybeSingle();

      if (profile?.phone) {
        await sendSms({
          to: profile.phone,
          text: `Sining Banwa: Your hold for "${row.event_title || "an event"}" has expired and the seats were released. Please book again if you still want to attend.`,
        });
        sent += 1;
      }
    }

    return sent;
  } catch {
    return 0;
  }
}