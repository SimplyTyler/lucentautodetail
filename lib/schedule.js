import { hasDatabase, query } from "./db";
import { currentBusinessDate, visitWindows } from "./visits";
import { bookableServices, serviceCities } from "./services";
import { normalizeVehicleInput } from "./vehicle";

function bookingDates() {
  // Calendar days, not rolling 24-hour windows. Leave today for phone requests.
  const today = Date.parse(currentBusinessDate());
  return Array.from({ length: 60 }, (_, i) =>
    new Date(today + (i + 1) * 86400000).toISOString().slice(0, 10)
  );
}

export async function availableDays() {
  const dates = bookingDates();
  const { rows } = hasDatabase() ? await query(
    `SELECT preferred_date::text AS day, preferred_window AS slot
       FROM service_requests WHERE preferred_date BETWEEN $1 AND $2
       AND status IN ('requested','confirmed','in_progress')`,
    [dates[0], dates.at(-1)]
  ) : { rows: [] };
  const reserved = new Set(rows.map(({ day, slot }) => day + slot));
  return dates.map(date => ({
    date,
    slots: visitWindows.map(w => w.code).filter(slot => !reserved.has(date + slot))
  }));
}

export function validateBooking(body, member) {
  const read = key => typeof body?.[key] === "string" ? body[key].trim() : "";
  const date = read("date");
  const slot = read("slot");
  const service = read("service");
  if (!bookingDates().includes(date) || !visitWindows.some(w => w.code === slot)) {
    return { error: "Choose an arrival window in the next 60 days." };
  }
  if (!bookableServices.some(s => s.code === service)) return { error: "Choose a detailing service." };
  const name = read("name");
  const email = read("email").toLowerCase();
  const phone = read("phone").replace(/[^0-9]/g, "").replace(/^1(?=\d{10}$)/, "");
  if (!member && (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)) {
    return { error: "Enter your name and a valid email address." };
  }
  if (phone.length !== 10) return { error: "Enter a 10-digit phone number." };
  const street = read("street");
  const city = read("city");
  const zip = read("zip");
  if (!serviceCities.includes(city) || street.length < 4 || street.length > 160 || !/^\d{5}$/.test(zip)) {
    return { error: "Enter a street address, service city, and 5-digit ZIP code." };
  }
  const vehicleId = member ? read("vehicleId") || null : null;
  const vehicle = vehicleId ? {} : normalizeVehicleInput({ year: read("year"), make: read("make"), model: read("model") });
  if (vehicle.error) return vehicle;
  return { value: {
    date, slot, service, phone, name, email, vehicleId, vehicle: vehicle.value,
    address: `${street}, ${city}, AZ ${zip}`,
    location: read("location") === "office" ? "office" : "home",
    notes: read("notes").slice(0, 1000) || null
  } };
}
