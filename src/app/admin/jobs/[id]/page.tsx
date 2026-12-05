import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requeueJob } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Job", robots: { index: false, follow: false } };

export default async function JobPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const actor = await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  let sitId = "";
  try {
    sitId = (JSON.parse(job.payload) as { sitId?: string }).sitId || "";
  } catch {
    sitId = "";
  }
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker={job.status} title={job.type} lede={job.createdBy ? `Queued by ${job.createdBy.email}` : "Queued without an actor"} />
      <Flash saved={query.saved} />
      <article className="card stack">
        <p>Attempts: {job.attempts}</p>
        <p>Payload: {job.payload}</p>
        {job.result ? <p>Result: {job.result}</p> : null}
        {job.lastError ? <p className="error">{job.lastError}</p> : null}
        {sitId ? <Link href={`/admin/sits/${sitId}`}>Open the sit</Link> : null}
      </article>
      {(job.status === "failed" || job.status === "completed") && can(actor, "jobs.process") ? (
        <form action={requeueJob}>
          <input type="hidden" name="id" value={job.id} />
          <button className="btn btn-quiet" type="submit">
            Requeue
          </button>
        </form>
      ) : null}
    </main>
  );
}
