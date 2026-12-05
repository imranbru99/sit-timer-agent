import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/bits";
import { SitFilters, SitTable } from "@/components/sit-table";
import { listSits, readQuery } from "@/lib/queries";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "All sits", robots: { index: false, follow: false } };

export default async function AdminSitsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; saved?: string; error?: string }>;
}) {
  await requirePermission("sits.read.all");
  const query = readQuery(await searchParams);
  const rows = await listSits({}, query.q, query.status, true);
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Office" title="Every sit" lede="Staff and admin can open any row. Members never see this list." />
      <Flash saved={query.saved} error={query.error} />
      <SitFilters q={query.q} status={query.status} />
      <SitTable rows={rows} base="/admin/sits" showPerson />
      <Link className="btn btn-slate" href="/admin/sits/new">
        New sit
      </Link>
    </main>
  );
}
