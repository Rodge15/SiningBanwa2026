"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { isUuid } from "@/lib/eventRules";
import { ROLES } from "@/lib/roles";
import { createAdminClient } from "@/lib/supabase/admin";

function back(reservationId, message, ok = true) {
  const key = ok ? "message" : "error";
  redirect(`/account/reservations/${reservationId}?${key}=${encodeURIComponent(message)}`);
}

// A customer leaves (or updates) feedback for a confirmed reservation.
// Writes one row per reservation into event_feedback (upsert).
export async function submitFeedback(formData) {
  const { user } = await requireRole(ROLES);

  const reservationId = String(formData.get("reservationId") || "");
  const rating = Number(formData.get("rating") || 0);
  const comment = String(formData.get("comment") || "").trim().slice(0, 2000);

  if (!isUuid(reservationId)) {
    redirect("/account/reservations");
  }
  if (!(rating >= 1 && rating <= 5)) {
    back(reservationId, "Please choose a rating from 1 to 5.", false);
  }

  const admin = createAdminClient();

  // The reservation must belong to this customer and be confirmed.
  const { data: reservation } = await admin
    .from("reservations")
    .select("id, event_id, event_title, customer_id, status")
    .eq("id", reservationId)
    .maybeSingle();

  if (!reservation || reservation.customer_id !== user.id) {
    redirect("/account/reservations");
  }
  if (reservation.status !== "confirmed") {
    back(reservationId, "You can leave feedback once your booking is confirmed.", false);
  }

  // Customer display name.
  let customerName = "Customer";
  const { data: profile } = await admin
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();
  customerName = profile?.full_name?.trim() || profile?.email || "Customer";

  // Keep the existing created_at if updating; always refresh updated_at.
  const { data: existing } = await admin
    .from("event_feedback")
    .select("id, created_at")
    .eq("reservation_id", reservationId)
    .maybeSingle();

  const row = {
    reservation_id: reservationId,
    event_id: reservation.event_id,
    customer_id: user.id,
    event_title: reservation.event_title || "Event",
    customer_name: customerName,
    rating,
    comment,
    updated_at: new Date().toISOString(),
  };
  if (existing?.id) {
    row.id = existing.id;
    row.created_at = existing.created_at;
  }

  const { error } = await admin
    .from("event_feedback")
    .upsert(row, { onConflict: "reservation_id" });

  if (error) {
    back(reservationId, "Your feedback could not be saved. Please try again.", false);
  }

  back(reservationId, existing ? "Your feedback was updated. Thank you!" : "Thank you for your feedback!");
}