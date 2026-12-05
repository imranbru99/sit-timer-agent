import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Sentences", robots: { index: false, follow: false } };

export default async function ChangePage() {
  const user = await requireUser();
  const sits = await prisma.sit.findMany({
    where: { userId: user.id },
    orderBy: [{ satOn: "desc" }, { createdAt: "desc" }],
  });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Sentences" title="Filed lines" lede="Each line is written by SIT_CHANGE. A blank line has not been filed yet." />
      {sits.map((sit) => (
        <article className="card" key={sit.id}>
          <p className="kicker">{isoDate(sit.satOn)}</p>
          <p className="sentence">{sit.filedLine || "Not filed yet"}</p>
          <Link href={`/sits/${sit.id}`}>Open sit</Link>
        </article>
      ))}
      {sits.length === 0 ? <p className="muted">No sits yet.</p> : null}
    </main>
  );
}
