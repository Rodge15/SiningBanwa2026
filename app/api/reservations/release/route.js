import { NextResponse, connection } from "next/server";
import { notifyExpiredHolds } from "@/lib/holdExpiry";
import { isMissingReservationSetup, reservationSetupMessage } from "@/lib/reservations";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("release_expired_seat_holds");

  if (error) {
    return NextResponse.json(
      {
        ok: false,
        released: 0,
        message: isMissingReservationSetup(error)
          ? reservationSetupMessage()
          : "Expired holds could not be released.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  // Best-effort: text customers whose holds just expired (one time each).
  const notified = await notifyExpiredHolds();

  return NextResponse.json(
    { ok: true, released: Number(data) || 0, notified },
    { headers: { "Cache-Control": "no-store" } },
  );
}