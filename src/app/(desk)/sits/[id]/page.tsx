import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash } from "@/components/bits";
import { SitDetail } from "@/components/sit-detail";
import { canEditSit, canViewSit } from "@/lib/access";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Sit", robots: { index: false, follow: false } };

export default async function SitPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const sit = await prisma.sit.findUnique({ where: { id } });
  if (!sit || !canViewSit(user, sit.userId)) notFound();
  return (
    <main id="main" className="wrap page stack">
      <Flash saved={query.saved} error={query.error} />
      <SitDetail sit={sit} area="desk" canEdit={canEditSit(user, sit.userId)} canQueue={can(user, "jobs.process")} />
    </main>
  );
}
