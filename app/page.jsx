import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Plus, Phone } from "lucide-react";
import { Reveal } from "../components/reveal";
import { Showcase } from "../components/showcase";
import { SiteFooter } from "../components/site-footer";
import { membershipPlans, formatMoney } from "../lib/plans";
import { services } from "../lib/services";

const questions = [
  ["Where can you detail my car?", "We travel to homes and offices in Paradise Valley, Scottsdale, and Phoenix. Let us know about gate access, parking, or property restrictions when you schedule."],
  ["How much does a one-time detail cost?", "Pricing depends on the size and condition of your vehicle. Include those details in your request and Lucas will confirm the price and timing with you. No payment is taken when you book."],
  ["What happens after I choose a time?", "We hold your requested arrival window while Lucas reviews your service and location. Your visit is confirmed when you hear back from him. For changes, call 480-675-4589."],
  ["Do I need a membership?", "No. You can book a single visit without an account. If you prefer recurring care, choose a monthly plan and manage your vehicles and appointments through the member portal."]
];

export default function Home() {
  return (
    <main className="lucentHome">
      <Showcase />
      <section className="chromeShell chromeBand" id="services">
        <div className="bandHead">
          <h2>Our services</h2>
          <Link href="/book?service=full_detail" className="lineLink">Book a full detail <ArrowUpRight size={18} /></Link>
        </div>
        <div className="serviceGallery">
          {services.map((s, i) => (
            <Reveal key={s.code} delay={i * 80}>
              <Link href={`/book?service=${s.code}`} className="servicePhoto">
                <div><Image src={s.photo} alt={s.alt} fill unoptimized /></div>
                <h3>{s.title} <ArrowUpRight /></h3>
                <p>{s.description}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="ownerBand" id="about">
        <div className="ownerPhoto">
          <Image src="/lucent-hero-v2.jpg" alt="Polished sports car in a detailing bay" fill sizes="(max-width: 800px) 100vw, 50vw" />
        </div>
        <Reveal className="ownerCopy">
          <div className="chromeLabel">About Lucent</div>
          <h2>Honest work.<br />No pressure.</h2>
          <p>I’m Lucas Tunduc, owner of Lucent Auto Detail. I bring detailing and ceramic coating care to your driveway in Paradise Valley, Scottsdale, and Phoenix.</p>
          <p>We’ll walk around the car together, talk through your priorities, and agree on a price before work begins. No unnecessary add-ons.</p>
          <a className="lineLink" href="tel:+14806754589"><Phone size={17} /> Call Lucas at 480-675-4589</a>
        </Reveal>
      </section>
      <section className="chromeShell chromeBand" id="memberships">
        <div className="bandHead">
          <h2>Monthly memberships</h2>
          <Link className="lineLink" href="/membership">Compare plans <ArrowRight size={18} /></Link>
        </div>
        {membershipPlans.map((p,i) => (
          <Link className="monthlyRow" key={p.code} href={`/membership?plan=${p.code}`} id={["drive", "collectors", "fleets"][i]}>
            <h3>{p.name}</h3><span>{p.audience}{p.minVehicles > 1 && " (5+)"}</span>
            <span><strong>{formatMoney(p.price)}</strong> / vehicle per month</span>
            <ArrowUpRight />
          </Link>
        ))}
      </section>
      <section id="process" className="chromeShell chromeBand frequent">
        <h2>Booking FAQ</h2>
        <div>
          {questions.map(([q,a]) => (
            <details key={q}><summary>{q}<Plus size={20} /></summary><p>{a}</p></details>
          ))}
        </div>
      </section>
      <section className="bookingBand">
        <Reveal className="chromeShell">
          <h2>Ready for a detail?</h2>
          <Link className="silverBtn" href="/book"><CalendarDays size={19} /> Find a time</Link>
        </Reveal>
      </section>
      <SiteFooter />
    </main>
  );
}
