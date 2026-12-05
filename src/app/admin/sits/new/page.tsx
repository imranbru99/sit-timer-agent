import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { SitForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New sit", robots: { index: false, follow: false } };

export default async function AdminNewSitPage() {
  const actor = await requirePermission("sits.write.all");
  const owners = await prisma.user.findMany({
    where: { active: true },
    select: { id: true, name: true, email: true },
    orderBy: { name: "asc" },
  });
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Office" title="Store a sit for someone" />
      <SitForm
        area="admin"
        satOn={isoDate(new Date())}
        planned={30}
        sat={0}
        worryBefore={0}
        worryAfter={0}
        note=""
        owners={owners}
        ownerId={actor.id}
      />
    </main>
  );
}
