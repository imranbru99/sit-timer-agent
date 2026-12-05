import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/bits";
import { SitFilters, SitTable } from "@/components/sit-table";
import { listSits, readQuery } from "@/lib/queries";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Sits", robots: { index: false, follow: false } };

export default async function SitsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; saved?: string; error?: string }> }) {
  const user = await requireUser();
  const query = readQuery(await searchParams);
  const rows = await listSits({ userId: user.id }, query.q, query.status, false);
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Desk" title="Your sits" lede="Each row is planned minutes, minutes sat, worry before, and worry after." />
      <Flash saved={query.saved} error={query.error} />
      <SitFilters q={query.q} status={query.status} />
      <SitTable rows={rows} base="/sits" />
      <Link className="btn btn-slate" href="/sits/new">
        New sit
      </Link>
    </main>
  );
}
