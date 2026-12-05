import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/dates";
import { markAllNotificationsRead, markNotificationRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Notices", robots: { index: false, follow: false } };

export default async function NoticesPage() {
  const user = await requireUser();
  const notices = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Notices" title="Sit filed" lede="A notice appears when SIT_CHANGE writes a sentence that was not already on the card." />
      {notices.some((notice) => !notice.read) ? (
        <form action={markAllNotificationsRead}>
          <button className="btn btn-quiet" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      {notices.map((notice) => (
        <article className="card" key={notice.id}>
          <p className="kicker">{longDate(notice.createdAt)}</p>
          <h2>{notice.title}</h2>
          <p>{notice.body}</p>
          {notice.read ? (
            <p className="muted">Read</p>
          ) : (
            <form action={markNotificationRead}>
              <input type="hidden" name="id" value={notice.id} />
              <button className="btn btn-quiet" type="submit">
                Mark read
              </button>
            </form>
          )}
        </article>
      ))}
      {notices.length === 0 ? <p className="muted">No notices yet.</p> : null}
    </main>
  );
}
