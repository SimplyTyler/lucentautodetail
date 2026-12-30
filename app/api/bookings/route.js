import { randomUUID } from "node:crypto";
import { getSession } from "../../../lib/auth";
import { hasDatabase, withTransaction } from "../../../lib/db";
import { availableDays, validateBooking } from "../../../lib/schedule";

const fail = (error, status = 400) => Response.json({ error }, { status });

export async function GET() {
  try {
    return Response.json({ days: await availableDays() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return fail("The schedule is temporarily unavailable. Please call 480-675-4589.", 503);
  }
}

export async function POST(request) {
  if (!hasDatabase()) return fail("Online booking is offline. Please call 480-675-4589.", 503);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail("Expected JSON.", 415);
  if (Number(request.headers.get("content-length")) > 16000) return fail("Request is too large.", 413);
  const body = await request.json().catch(() => null);
  if (!body || body.website) return fail("Invalid request.");
  const session = await getSession();
  const userId = session?.role === "user" ? session.id : null;
  if (Boolean(userId) !== body.member) return fail("Your session changed. Refresh before booking.", 401);
  const { error, value } = validateBooking(body, !!userId);
  if (error) return fail(error);

  try {
    return await withTransaction(async tx => {
      const { date, slot, service, vehicle, name, email, phone, address, location, notes } = value;
      let { vehicleId } = value;
      if (!userId) {
        await tx("SELECT pg_advisory_xact_lock(hashtext($1))", [phone]);
        const pending = await tx(
          `SELECT COUNT(*) AS count FROM service_requests
            WHERE user_id IS NULL AND contact_phone = $1 AND status = 'requested'
            AND created_at > NOW() - INTERVAL '24 hours'`, [phone]
        );
        if (Number(pending.rows[0].count) >= 3) return fail("Please call Lucas for additional bookings.", 429);
      } else if (vehicleId) {
        const owned = await tx("SELECT id FROM vehicles WHERE id = $1 AND user_id = $2 FOR SHARE", [vehicleId, userId]);
        if (!owned.rowCount) return fail("Select a vehicle from your garage.");
      } else {
        vehicleId = randomUUID();
        await tx("INSERT INTO vehicles (id, user_id, year, make, model) VALUES ($1,$2,$3,$4,$5)",
          [vehicleId, userId, vehicle.year, vehicle.make, vehicle.model]);
      }
      await tx(
        `INSERT INTO service_requests
           (id, user_id, vehicle_id, preferred_date, preferred_window, service_type, service_location, service_address,
            notes, guest_name, guest_email, guest_vehicle, contact_phone, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'requested')`,
        [randomUUID(), userId, vehicleId, date, slot, service, location, address, notes,
          userId ? null : name, userId ? null : email,
          userId ? null : `${vehicle.year} ${vehicle.make} ${vehicle.model}`, phone]
      );
      return Response.json({ status: "requested" }, { status: 201 });
    });
  } catch (error) {
    if (error.constraint === "service_window_reserved") {
      return fail("Someone just booked this window. Please choose another time.", 409);
    }
    console.error("Booking failed", error.code);
    return fail("We couldn’t save your visit. Please try again or call 480-675-4589.", 500);
  }
}
