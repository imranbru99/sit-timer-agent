import type { Metadata } from "next";
import Link from "next/link";
import { ChangeValue, PageHead } from "@/components/bits";
import { addDays, isoDate, weekdayLabel } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Week", robots: { index: false, follow: false } };

export default async function WeekPage() {
  const user = await requireUser();
  const start = addDays(new Date(), -6);
  const sits = await prisma.sit.findMany({
    where: { userId: user.id, satOn: { gte: start } },
    orderBy: { createdAt: "asc" },
  });
  const days = Array.from({ length: 7 }, (_, index) => addDays(new Date(), -index));
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Week" title="Seven days on the desk" lede="Days without a sit stay on the strip so a quiet day is visible." />
      {days.map((day) => {
        const key = isoDate(day);
        const rows = sits.filter((sit) => isoDate(sit.satOn) === key);
        return (
          <section className="card" key={key}>
            <h2>{weekdayLabel(day)}</h2>
            {rows.length === 0 ? <p className="muted">No sit.</p> : null}
            {rows.map((sit) => (
              <p key={sit.id}>
                <Link href={`/sits/${sit.id}`}>
                  Sat {sit.sat} of {sit.planned}
                </Link>
                . Worry change <ChangeValue before={sit.worryBefore} after={sit.worryAfter} />.
              </p>
            ))}
          </section>
        );
      })}
    </main>
  );
}
