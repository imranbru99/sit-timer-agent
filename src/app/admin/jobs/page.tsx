import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/dates";
import { processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Jobs", robots: { index: false, follow: false } };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; processed?: string; completed?: string; failed?: string }>;
}) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { createdBy: true } });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Queue" title="SIT_CHANGE" lede="This button runs the same worker as npm run jobs." />
      <Flash saved={query.saved} error={query.error} processed={query.processed} completed={query.completed} failed={query.failed} />
      <form action={processJobs}>
        <button className="btn btn-slate" type="submit">
          Process due jobs
        </button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Status</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{longDate(job.createdAt)}</Link>
                </td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{job.createdBy?.email || "System"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
