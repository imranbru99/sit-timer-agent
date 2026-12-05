import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHead } from "@/components/bits";
import { SitForm } from "@/components/forms";
import { canEditSit } from "@/lib/access";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Edit sit", robots: { index: false, follow: false } };

export default async function EditSitPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const sit = await prisma.sit.findUnique({ where: { id } });
  if (!sit) notFound();
  if (!canEditSit(user, sit.userId)) redirect("/forbidden");
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Edit" title="Change this sit" lede="If the four numbers change, the filed sentence clears until SIT_CHANGE runs again." />
      <SitForm
        area="desk"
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
