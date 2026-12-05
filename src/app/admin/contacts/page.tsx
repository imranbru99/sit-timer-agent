import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/dates";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Messages", robots: { index: false, follow: false } };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Office" title="Messages" lede="Stored on this install. Nothing here is emailed." />
      <Flash saved={query.saved} error={query.error} />
      {messages.map((message) => (
        <article className="card" key={message.id}>
          <p className="kicker">{longDate(message.createdAt)}</p>
          <h2>
            <Link href={`/admin/contacts/${message.id}`}>{message.subject}</Link>
          </h2>
          <p className="muted">
            {message.name} · {message.email}
          </p>
        </article>
      ))}
      {messages.length === 0 ? <p className="muted">No messages yet.</p> : null}
    </main>
  );
}
