import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { worryChange } from "@/lib/sits";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Charts", robots: { index: false, follow: false } };

export default async function ChartsPage() {
  await requirePermission("sits.read.all");
  const sits = await prisma.sit.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { satOn: "desc" },
    take: 12,
  });
  const count = sits.length;
  const mean =
    count === 0 ? 0 : sits.reduce((sum, sit) => sum + worryChange(sit.worryBefore, sit.worryAfter), 0) / count;
  const eased = sits.filter((sit) => worryChange(sit.worryBefore, sit.worryAfter) < 0).length;
  return (
    <main id="main" className="wrap page stack">
      <PageHead
        kicker="Charts"
        title="Minutes and marks"
        lede="Bars show the two worry marks. The mean is arithmetic across the rows on this page."
      />
      <div className="stat-grid">
        <article className="card">
          <h2>Rows</h2>
          <p className="sentence">{count}</p>
        </article>
        <article className="card">
          <h2>Mean change</h2>
          <p className="sentence">{count ? mean.toFixed(1) : "0"}</p>
        </article>
        <article className="card">
          <h2>Below zero</h2>
          <p className="sentence">{eased}</p>
        </article>
      </div>
      {sits.map((sit) => (
        <article className="card" key={sit.id}>
          <h2>
            {sit.user.name} · {isoDate(sit.satOn)}
          </h2>
          <p>
            Sat {sit.sat} of {sit.planned}. Worry change {worryChange(sit.worryBefore, sit.worryAfter)}.
          </p>
          <div className="pair">
            <span>
              Before {sit.worryBefore}
              <span className="bar">
                <span style={{ width: `${sit.worryBefore * 10}%` }} />
              </span>
            </span>
            <span>
              After {sit.worryAfter}
              <span className="bar sat">
                <span style={{ width: `${sit.worryAfter * 10}%` }} />
              </span>
            </span>
          </div>
        </article>
      ))}
    </main>
  );
}
