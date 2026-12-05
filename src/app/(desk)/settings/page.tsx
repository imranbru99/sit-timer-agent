import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/bits";
import { DeskSettingsForm } from "@/components/forms";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Desk settings", robots: { index: false, follow: false } };

export default async function DeskSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Settings" title="Notices and password" lede="The install flag sitEnabled is changed in the office, not on this page." />
      <Flash saved={query.saved} />
      <DeskSettingsForm notifyOnSit={user.notifyOnSit} />
    </main>
  );
}
