import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Sentences", robots: { index: false, follow: false } };

export default async function AdminChangesPage() {
  await requirePermission("sits.read.all");
  const sits = await prisma.sit.findMany({
    include: { user: { select: { name: true } } },
    orderBy: [{ satOn: "desc" }, { createdAt: "desc" }],
    take: 100,
  });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Office" title="Filed sentences" lede="SIT_CHANGE writes these lines. A blank row is still waiting for the job." />
      {sits.map((sit) => (
        <article className="card" key={sit.id}>
          <p className="kicker">
            {isoDate(sit.satOn)} · {sit.user.name}
          </p>
          <p className="sentence">{sit.filedLine || "Not filed yet"}</p>
          <Link href={`/admin/sits/${sit.id}`}>Open sit</Link>
        </article>
      ))}
    </main>
  );
}
