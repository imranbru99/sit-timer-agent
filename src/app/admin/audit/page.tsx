import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/dates";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Audit", robots: { index: false, follow: false } };

export default async function AuditPage() {
  await requirePermission("audit.read");
  const rows = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 80, include: { actor: true } });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Office" title="Audit" lede="Held notes are recorded without the note text." />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{longDate(row.createdAt)}</td>
                <td>{row.actor?.email || "System"}</td>
                <td>{row.action}</td>
                <td>{row.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
