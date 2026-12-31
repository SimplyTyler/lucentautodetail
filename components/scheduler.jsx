"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, MapPin, Phone } from "lucide-react";
import { bookableServices, serviceCities } from "../lib/services";
import { visitWindows } from "../lib/visits";

const dateLabel = (date, options = { weekday: "short", month: "long", day: "numeric", year: "numeric" }) =>
  new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(new Date(date));

function Calendar({ days, date, onPick }) {
  const months = [...new Set(days.map(day => day.date.slice(0, 7)))];
  const [visible, setVisible] = useState(date?.slice(0, 7) || months[0]);
  const month = months.includes(visible) ? visible : months[0];
  const index = months.indexOf(month);
  function moveTo(target) {
    setVisible(target);
    onPick(days.find(day => day.date.startsWith(target) && day.slots.length)?.date);
  }
  const first = new Date(month + "-01");
  const length = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();

  return (
    <div className="bookingCalendar">
      <div className="monthSwitch">
        <h3 aria-live="polite">{dateLabel(first, { month: "long", year: "numeric" })}</h3>
        <button type="button" title="Previous month" aria-label="Previous month" disabled={!index}
          onClick={() => moveTo(months[index - 1])}><ChevronLeft size={18} /></button>
        <button type="button" title="Next month" aria-label="Next month" disabled={index === months.length - 1}
          onClick={() => moveTo(months[index + 1])}><ChevronRight size={18} /></button>
      </div>
      <div className="monthGrid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => <span key={d}>{d}</span>)}
        {Array.from({ length }, (_, i) => {
          const key = month + "-" + String(i + 1).padStart(2, "0");
          const open = days.find(day => day.date === key)?.slots.length;
          return (
            <button key={key} type="button" style={i === 0 ? { gridColumnStart: first.getUTCDay() + 1 } : undefined}
              disabled={!open} aria-pressed={key === date} aria-label={dateLabel(key)} onClick={() => onPick(key)}>
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function BookingDetails({ member, vehicles }) {
  const [vehicle, setVehicle] = useState(vehicles[0]?.id || "");
  return (
    <div className="bookingFields">
      <h2>Contact details</h2>
      {member ? <p className="wide">{member.name} &middot; {member.email}</p> : (
        <>
          <label>Full name<input name="name" autoComplete="name" required maxLength={100} /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        </>
      )}
      <label>Phone number<input name="phone" type="tel" defaultValue={member?.phone || ""} autoComplete="tel"
        placeholder="480-555-0100" required maxLength={24} /></label>
      <label>Location<select name="location"><option value="home">Home</option><option value="office">Office</option></select></label>
      <label className="wide">Street address<input name="street" autoComplete="address-line1" required maxLength={160} minLength={4} /></label>
      <label>City<select name="city" defaultValue="" required><option disabled value="">Select city</option>
        {serviceCities.map(city => <option key={city}>{city}</option>)}
      </select></label>
      <label>AZ ZIP code<input name="zip" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{5}" required maxLength={5} /></label>
      <h2>Vehicle</h2>
      {vehicles.length > 0 && <label className="wide">Your garage
        <select name="vehicleId" value={vehicle} onChange={e => setVehicle(e.target.value)}>
          {vehicles.map(v => <option key={v.id} value={v.id}>{v.year} {v.make} {v.model}</option>)}
          <option value="">Add a new vehicle</option>
        </select>
      </label>}
      {!vehicle && (
        <div className="wide vehicleInputs">
          <label>Year<input name="year" inputMode="numeric" pattern="(19[0-9]{2}|20[0-9]{2}|2100)" placeholder="2025" maxLength={4} required /></label>
          <label>Make<input name="make" placeholder="Porsche" maxLength={80} required /></label>
          <label>Model<input name="model" placeholder="911" maxLength={80} required /></label>
          {member && <small className="wide">This vehicle will be added to your garage.</small>}
        </div>
      )}
      <label className="wide">Visit notes (optional)<textarea rows={3} name="notes" maxLength={1000} placeholder="Vehicle condition, access, or special requests" /></label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden />
    </div>
  );
}

export function Scheduler({ initialDays, initialService, preview, member, vehicles = [] }) {
  const [days, setDays] = useState(initialDays);
  const [date, setDate] = useState(days.find(day => day.slots.length)?.date);
  const [service, setService] = useState(initialService);
  const [slot, setSlot] = useState("");
  const [step, setStep] = useState("time");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const heading = useRef(null);
  const selected = bookableServices.find(s => s.code === service);
  const windowLabel = visitWindows.find(w => w.code === slot)?.detail;
  const available = days.find(day => day.date === date)?.slots || [];
  const timeStep = step === "time";
  const done = step === "done";

  function go(next) {
    setStep(next);
    setError("");
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }

  async function submit(e) {
    e.preventDefault();
    if (busy || !slot) return;
    if (timeStep) return go("details");
    const form = Object.fromEntries(new FormData(e.currentTarget));
    if (form.phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").length !== 10) {
      return setError("Enter a 10-digit phone number.");
    }
    if (preview) return go("done");
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, member: !!member, date, service, slot })
      });
      const result = await response.json();
      if (response.status === 409) {
        setSlot("");
        go("time");
        const refreshed = await fetch("/api/bookings", { cache: "no-store" });
        const data = await refreshed.json();
        if (!refreshed.ok) return setError(data.error);
        setDays(data.days);
        setDate(data.days.find(day => day.date === date && day.slots.length)?.date || data.days.find(day => day.slots.length)?.date);
      }
      if (!response.ok) return setError(result.error);
      go("done");
    } catch {
      setError("We couldn’t verify your booking. Please call Lucas at 480-675-4589.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="scheduleWrap">
      <div className="trackLabel">Lucent scheduling</div>
      <h1 ref={heading} tabIndex={-1}>{done ? (preview ? "Preview complete" : "Request received") : "Book a detail"}<em>.</em></h1>
      {preview && <p className="previewBanner">Preview only. No booking will be sent. Call <a href="tel:+14806754589">480-675-4589</a> to schedule.</p>}
      {done ? (
        <div className="bookingDone" role="status">
          <Check size={32} />
          <h2>{selected.title}</h2>
          <p>{dateLabel(date)} &middot; {windowLabel} (Phoenix time)</p>
          {!preview && <p>Lucas will contact you to confirm the price and arrival window. Your appointment is pending until then.</p>}
          <Link className="sunBtn" href={member ? "/portal" : "/"}>{member ? "Member portal" : "Back home"} <ArrowRight size={18} /></Link>
        </div>
      ) : (
        <form onSubmit={submit}>
          <div className="bookingSteps">
            <span aria-current={timeStep ? "step" : undefined}>01 &nbsp; Service &amp; time</span>
            <span aria-current={!timeStep ? "step" : undefined}>02 &nbsp; Your details</span>
          </div>
          <div className="scheduleLayout">
            <div>
              {timeStep && error && <p className="slotError" role="alert">{error}</p>}
              <div hidden={!timeStep}>
                <label className="chooseService">Service
                  <select value={service} onChange={e => setService(e.target.value)}>
                    {bookableServices.map(s => <option key={s.code} value={s.code}>{s.title}</option>)}
                  </select>
                </label>
                <p>{selected.description}</p>
                <Calendar key={days[0].date} days={days} date={date} onPick={key => { setDate(key); setSlot(""); setError(""); }} />
                {date ? (
                  <>
                    <h3>Arrival window <small>&middot; Phoenix time</small></h3>
                    <div className="slotChoices">
                      {visitWindows.map(w => (
                        <button type="button" key={w.code} disabled={!available.includes(w.code)} aria-pressed={slot === w.code}
                          onClick={() => { setSlot(w.code); setError(""); }}>
                          {w.name}<small>{available.includes(w.code) ? w.detail : "Taken"}</small>
                        </button>
                      ))}
                    </div>
                  </>
                ) : <p>No openings this month. Try another month or call Lucas.</p>}
              </div>
              <fieldset hidden={timeStep} disabled={timeStep || busy}>
                <BookingDetails member={member} vehicles={vehicles} />
              </fieldset>
            </div>
            <aside className="bookingSummary">
              <div className="bookingVisual" data-service={service} />
              <h2>Visit summary</h2>
              <strong>{selected.title}</strong>
              <div aria-live="polite">
                <span><CalendarDays /> {date ? dateLabel(date) : "No dates available"}</span>
                <span><Clock3 /> {windowLabel || "Select a window"}</span>
                <span><MapPin /> Mobile service</span>
              </div>
              <p>{service === "ceramic_consultation" ? "This visit is a consultation. Coating is scheduled separately." : "Lucas will confirm your price and arrival window. No payment is due now."}</p>
              {error && !timeStep && <p role="alert">{error}</p>}
              <button className="sunBtn" type="submit" disabled={!slot || busy}>
                {busy ? "Sending..." : timeStep ? "Continue" : preview ? "Preview request" : "Request booking"} <ArrowRight size={18} />
              </button>
              {!timeStep && <button type="button" disabled={busy} className="editTime" onClick={() => go("time")}><ArrowLeft size={16} /> Edit service or time</button>}
              {timeStep && !member && <Link className="editTime" href={`/account?next=${encodeURIComponent("/book?service=" + service)}`}>Member sign in <ArrowRight size={16} /></Link>}
              <a href="tel:+14806754589"><Phone size={16} />480-675-4589</a>
            </aside>
          </div>
        </form>
      )}
    </section>
  );
}
