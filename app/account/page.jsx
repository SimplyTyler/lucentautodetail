import { redirect } from "next/navigation";
import { SiteHeader } from "../../components/site-header";
import { AuthPanel } from "../../components/auth-panel";
import { getCurrentUser, getSession } from "../../lib/auth";
import { hasDatabase } from "../../lib/db";

export const metadata = { title: "Account" };

export default async function AccountPage({ searchParams }) {
  const user = await getCurrentUser(await getSession());
  if (user) redirect("/portal");

  const params = await searchParams;
  const nextPath = typeof params?.next === "string" && params.next.startsWith("/") && !params.next.startsWith("//") ? params.next : "/portal";

  return (
    <main id="top" className="welcomePage">
      <SiteHeader />
      <section className="shell welcomeForm">
        <AuthPanel initialMode={params?.mode} nextPath={nextPath} preview={!hasDatabase()} />
      </section>
    </main>
  );
}
