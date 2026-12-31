import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Phone, Plus } from "lucide-react";
import { ProjectGallery } from "../components/project-gallery";
import { Reveal } from "../components/reveal";
import { ServiceMenu } from "../components/service-menu";
import { Showcase } from "../components/showcase";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { membershipPlans, formatMoney } from "../lib/plans";

const questions = [
  ["Where can you detail my car?", "We travel to homes and offices in Paradise Valley, Scottsdale, and Phoenix. Let us know about gate access, parking, or property restrictions when you schedule."],
  ["How much does a one-time detail cost?", "Pricing depends on the size and condition of your vehicle. Include those details in your request and Lucas will confirm the price and timing with you. No payment is taken when you book."],
  ["What happens after I choose a time?", "We hold your requested arrival window while Lucas reviews your service and location. Your visit is confirmed when you hear back from him. For changes, call 480-675-4589."],
  ["Do I need a membership?", "No. You can book a single visit without an account. If you prefer recurring care, choose a monthly plan and manage your vehicles and appointments through the member portal."]
];

export default function Home() {
  return (
    <main className="lucentHome" id="top">
      <SiteHeader />
      <Showcase />
      <section className="shell featureBand" id="services">
        <div className="featureHead">
          <h2>Our services<em>.</em></h2>
          <a href="tel:+14806754589" className="textAction"><Phone size={17} /> Get a quote</a>
        </div>
        <Reveal><ServiceMenu /></Reveal>
      </section>
      <ProjectGallery />
      <section id="memberships" className="careBand featureBand">
        <div className="shell">
          <Reveal>
            <div className="trackLabel">Monthly memberships</div>
            <h2>Keep it <em>pristine.</em></h2>
            <p>One visit per vehicle, every month. Choose a plan for your daily driver, collection, or fleet.</p>
          </Reveal>
          <div className="careRows">
            {membershipPlans.map((p,i) => (
              <Link key={p.code} id={["drive","collectors","fleets"][i]} href={`/membership?plan=${p.code}`}>
                <span><strong>{p.name}</strong><small>{p.audience}{p.minVehicles > 1 && " (5+)"}</small></span>
                <span><strong>{formatMoney(p.price)}</strong><small>per vehicle / mo</small></span>
                <ArrowUpRight />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section id="about" className="shell featureBand ownerStory">
        <div className="storyPhoto">
          <Image src="/work/audi.webp" alt="Lucas polishing an Audi S4 by hand with a machine polisher" fill unoptimized />
        </div>
        <Reveal>
          <div className="trackLabel">Meet your detailer</div>
          <h2>Lucas Tunduc<em>.</em></h2>
          <p>I started Lucent Auto Detail for people who care who touches their car. I’ll come to your home or office, walk around the vehicle with you, and recommend the work it needs.</p>
          <p>We’ll agree on a price before I start. No pressure. No unnecessary add-ons.</p>
          <a href="tel:+14806754589" className="textAction"><Phone size={17} /> Call Lucas at 480-675-4589</a>
        </Reveal>
      </section>
      <section id="process" className="shell featureBand frequent">
        <h2>Booking FAQ<em>.</em></h2>
        <div>
          {questions.map(([q,a]) => (
            <details key={q}><summary>{q}<Plus size={20} /></summary><p>{a}</p></details>
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
