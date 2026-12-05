import type { Metadata } from "next";
import Link from "next/link";
import { ChangeValue } from "@/components/bits";
import { RoundClock } from "@/components/clock";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Desk", robots: { index: false, follow: false } };

export default async function DashboardPage() {
  const user = await requireUser();
  const [sits, total, unread, brand, sums] = await Promise.all([
    prisma.sit.findMany({ where: { userId: user.id }, orderBy: [{ satOn: "desc" }, { createdAt: "desc" }], take: 5 }),
    prisma.sit.count({ where: { userId: user.id } }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
    publicBrand(),
    prisma.sit.aggregate({ where: { userId: user.id }, _sum: { planned: true, sat: true } }),
  ]);
  const latest = sits[0];
  const planned = sums._sum.planned ?? 0;
  const sat = sums._sum.sat ?? 0;

  return (
    <main id="main" className="wrap page">
      <p className="kicker">{brand.deskName}</p>
      <h1>Hello, {user.name}</h1>
      <p className="lede">
        {brand.sitEnabled
          ? "sitEnabled is on. SIT_CHANGE can file a sentence."
          : "sitEnabled is off. SIT_CHANGE will skip and leave filed sentences as they are."}
      </p>
      <div className="stat-grid">
        <article className="card">
          <h2>Sits</h2>
          <p className="sentence">{total}</p>
          <p className="muted">The list below shows the latest five.</p>
        </article>
        <article className="card">
          <h2>Minutes</h2>
          <p className="sentence">
            {sat} <span className="muted">sat of {planned}</span>
          </p>
        </article>
        <article className="card">
          <h2>Notices</h2>
          <p className="sentence">{unread}</p>
          <Link href="/notifications">Open notices</Link>
        </article>
      </div>
      <section className="page sit-layout">
        <div className="stack">
          <h2>Latest sits</h2>
          {latest ? (
            <ul className="stack">
              {sits.map((sit) => (
                <li className="card" key={sit.id}>
                  <Link href={`/sits/${sit.id}`}>{isoDate(sit.satOn)}</Link>
                  <p>
                    Sat {sit.sat} of {sit.planned}. Worry change <ChangeValue before={sit.worryBefore} after={sit.worryAfter} />.
                  </p>
                  <p className="muted">{sit.filedLine || "Not filed yet"}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No sits yet. Store the first one when you are ready.</p>
          )}
          <Link className="btn btn-slate" href="/sits/new">
            New sit
          </Link>
        </div>
        <RoundClock planned={latest?.planned ?? 30} sat={latest?.sat ?? 0} />
      </section>
    </main>
  );
}
