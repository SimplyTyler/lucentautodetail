import { MembershipConfigurator } from "../../components/membership-configurator";
import { SiteFooter } from "../../components/site-footer";
import { SiteHeader } from "../../components/site-header";
import { getPlan } from "../../lib/plans";

export const metadata = { title: "Memberships" };

export default async function MembershipPage({ searchParams }) {
  const params = await searchParams;
  const initialPlan = getPlan(params?.plan) ? params.plan : "drive";

  return (
    <main id="top" className="joinPage">
      <SiteHeader />
      <section className="joinBanner">
        <div className="shell">
          <div className="trackLabel">Lucent memberships</div>
          <h1>Monthly car care<em>.</em></h1>
          <p>One on-site visit each month, priced per vehicle.</p>
        </div>
      </section>
      <section className="shell buildPlan">
        <MembershipConfigurator initialPlan={initialPlan} />
        <div className="planNotes">
          <strong>Before your first visit</strong>
          <p>Lucas will confirm the address, vehicle condition, and arrival window. Oversized vehicles, deep cleaning, paint correction, and coatings may need a separate quote.</p>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
