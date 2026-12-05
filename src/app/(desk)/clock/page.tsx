import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/bits";
import { RoundClock } from "@/components/clock";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Clock", robots: { index: false, follow: false } };

export default async function DeskClockPage() {
  const user = await requireUser();
  const latest = await prisma.sit.findFirst({
    where: { userId: user.id },
    orderBy: [{ satOn: "desc" }, { createdAt: "desc" }],
  });
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Clock"
        title="Your latest face"
        lede="The hand follows minutes sat. The outer ring follows the minutes you planned."
      />
      {latest ? (
        <div className="sit-layout">
          <article className="card">
            <p className="sentence">{latest.filedLine || "Not filed yet"}</p>
            <p>
              <Link href={`/sits/${latest.id}`}>Open this sit</Link>
            </p>
          </article>
          <RoundClock planned={latest.planned} sat={latest.sat} />
        </div>
      ) : (
        <p className="muted">
          The clock is waiting for a sit. <Link href="/sits/new">Store one</Link>.
        </p>
      )}
    </main>
  );
}
