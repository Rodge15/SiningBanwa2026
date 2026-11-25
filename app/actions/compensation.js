"use server";

import { requireRole } from "@/lib/auth";
import { isUuid } from "@/lib/eventRules";
import { ADMIN_ROLES } from "@/lib/roles";
import { createAdminClient } from "@/lib/supabase/admin";

// Saves the whole compensation sheet (columns + rows) for one event.
// Called imperatively from the client editor; returns a plain result object.
export async function saveCompensation(eventId, payload) {
  const { user } = await requireRole(ADMIN_ROLES);

  if (!isUuid(eventId)) {
    return { ok: false, error: "That event was not valid." };
  }

  let parsed;
  try {
    parsed = typeof payload === "string" ? JSON.parse(payload) : payload;
  } catch {
    return { ok: false, error: "The data could not be read." };
  }

  const columns = Array.isArray(parsed?.columns) ? parsed.columns : [];
  const rows = Array.isArray(parsed?.rows) ? parsed.rows : [];

  if (columns.length === 0) {
    return { ok: false, error: "The sheet needs at least one column." };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("event_compensation").upsert(
    {
      event_id: eventId,
      columns,
      rows,
      updated_at: new Date().toISOString(),
      updated_by: user.id,
    },
    { onConflict: "event_id" },
  );

  if (error) {
    return { ok: false, error: error.message || "The sheet could not be saved." };
  }

  return { ok: true };
}