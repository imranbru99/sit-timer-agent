import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/dates";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "All notices", robots: { index: false, follow: false } };

export default async function AdminNoticesPage() {
  await requirePermission("notifications.read");
  const notices = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: { select: { email: true } } },
  });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Office" title="Notices" lede="These are the in-app lines written when a sentence changes." />
      {notices.map((notice) => (
        <article className="card" key={notice.id}>
          <p className="kicker">
            {longDate(notice.createdAt)} · {notice.user.email} · {notice.read ? "Read" : "Unread"}
          </p>
          <h2>{notice.title}</h2>
          <p>{notice.body}</p>
        </article>
      ))}
      {notices.length === 0 ? <p className="muted">No notices yet.</p> : null}
    </main>
  );
}
