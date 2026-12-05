import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash, PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/dates";
import { deleteMessage } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Message", robots: { index: false, follow: false } };

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePermission("messages.read");
  const { id } = await params;
  const query = await searchParams;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker={longDate(message.createdAt)} title={message.subject} lede={`${message.name} · ${message.email}`} />
      <Flash error={query.error} />
      <article className="card">
        <p>{message.message}</p>
      </article>
      <form action={deleteMessage} className="card stack">
        <input type="hidden" name="id" value={message.id} />
        <label className="check">
          <input name="confirm" type="checkbox" />
          Remove this message
        </label>
        <button className="btn btn-danger" type="submit">
          Delete message
        </button>
      </form>
    </main>
  );
}
