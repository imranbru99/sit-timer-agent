import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHead } from "@/components/bits";
import { SitForm } from "@/components/forms";
import { canEditSit } from "@/lib/access";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Edit sit", robots: { index: false, follow: false } };

export default async function AdminEditSitPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requirePermission("sits.write.all");
  const { id } = await params;
  const sit = await prisma.sit.findUnique({ where: { id } });
  if (!sit) notFound();
  if (!canEditSit(actor, sit.userId)) redirect("/forbidden");
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Office" title="Edit sit" />
      <SitForm
        area="admin"
        id={sit.id}
        satOn={isoDate(sit.satOn)}
        planned={sit.planned}
        sat={sit.sat}
        worryBefore={sit.worryBefore}
        worryAfter={sit.worryAfter}
        note={sit.note}
      />
    </main>
  );
}
