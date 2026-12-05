import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash } from "@/components/bits";
import { SitDetail } from "@/components/sit-detail";
import { canEditSit } from "@/lib/access";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Sit", robots: { index: false, follow: false } };

export default async function AdminSitPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requirePermission("sits.read.all");
  const { id } = await params;
  const query = await searchParams;
  const sit = await prisma.sit.findUnique({ where: { id }, include: { user: { select: { name: true, email: true } } } });
  if (!sit) notFound();
  return (
    <main id="main" className="wrap page stack">
      <Flash saved={query.saved} error={query.error} />
      <SitDetail sit={sit} area="admin" canEdit={canEditSit(actor, sit.userId)} canQueue={can(actor, "jobs.process")} />
    </main>
  );
}
