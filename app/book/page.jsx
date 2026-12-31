import { SiteHeader } from "../../components/site-header";
import { SiteFooter } from "../../components/site-footer";
import { Scheduler } from "../../components/scheduler";
import { getSession } from "../../lib/auth";
import { hasDatabase, query } from "../../lib/db";
import { availableDays } from "../../lib/schedule";
import { bookableServices } from "../../lib/services";
import "./booking.css";

export const metadata = { title: "Book a detail" };

export default async function BookPage({ searchParams }) {
  const { service } = await searchParams;
  const session = await getSession();
  const preview = !hasDatabase();
  const signedIn = !preview && session?.role === "user";
  const initialService = bookableServices.find(s => s.code === service)?.code || "full_detail";
  let days, member, vehicles;
  try {
    if (signedIn) {
      member = (await query("SELECT name, email, phone FROM users WHERE id = $1", [session.id])).rows[0];
      vehicles = (await query("SELECT id, year, make, model FROM vehicles WHERE user_id = $1 ORDER BY created_at", [session.id])).rows;
    }
    days = await availableDays();
  } catch (error) {
    console.error("Schedule unavailable", error.code);
  }

  return (
    <main className="schedulePage" id="top">
      <SiteHeader />
      {days ? (
        <Scheduler key={initialService} initialService={initialService} initialDays={days} preview={preview}
          member={member} vehicles={vehicles} />
      ) : (
        <div className="shell featureBand">
          <h1>Online booking is temporarily unavailable.</h1>
          <a className="textAction" href="tel:+14806754589">Call Lucas at 480-675-4589</a>
        </div>
      )}
      <SiteFooter />
    </main>
  );
}
