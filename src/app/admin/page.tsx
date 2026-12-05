import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Office", robots: { index: false, follow: false } };

export default async function AdminHome() {
  await requireDesk();
  const [people, sits, pending, messages, brand, latest] = await Promise.all([
    prisma.user.count(),
    prisma.sit.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
    publicBrand(),
    prisma.sit.findFirst({ orderBy: { updatedAt: "desc" } }),
  ]);
  return (
    <main id="main" className="wrap page">
      <p className="kicker">{brand.deskName}</p>
      <h1>Office</h1>
      <p className="lede">sitEnabled is {brand.sitEnabled ? "on" : "off"}. Pending SIT_CHANGE jobs: {pending}.</p>
      <div className="stat-grid">
        <article className="card">
          <h2>People</h2>
          <p className="sentence">{people}</p>
          <Link href="/admin/users">Directory</Link>
        </article>
        <article className="card">
          <h2>Sits</h2>
          <p className="sentence">{sits}</p>
          <Link href="/admin/sits">All sits</Link>
        </article>
        <article className="card">
          <h2>Queue</h2>
          <p className="sentence">{pending}</p>
          <Link href="/admin/jobs">Process jobs</Link>
        </article>
        <article className="card">
          <h2>Messages</h2>
          <p className="sentence">{messages}</p>
          <Link href="/admin/contacts">Inbox</Link>
        </article>
      </div>
      <section className="page">
        <h2>Latest filed sentence</h2>
        <p className="sentence">{latest?.filedLine || "No sentence filed yet."}</p>
      </section>
    </main>
  );
}
