import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "CSV", robots: { index: false, follow: false } };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.sits") || can(user, "sits.read.all");
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Export" title="Minutes and scores only" lede="The file has four columns: planned, sat, before, after." />
      <Prose>
        <p>Notes are not in the file. Filed sentences are not in the file. Names are not in the file. The header row is those four words.</p>
        <p>A member download contains that person’s sits. Staff and admin can also download every sit on the install, still with the same four columns.</p>
      </Prose>
      <div className="row-actions">
        <a className="btn btn-slate" href="/api/sits/export">
          Download my CSV
        </a>
        {all ? (
          <a className="btn btn-quiet" href="/api/sits/export?scope=all">
            Download every sit
          </a>
        ) : null}
      </div>
    </main>
  );
}
