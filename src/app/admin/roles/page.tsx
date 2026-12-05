import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Roles", robots: { index: false, follow: false } };

export default async function RolesPage() {
  await requireDesk();
  const roles = await prisma.role.findMany({ include: { _count: { select: { users: true, permissions: true } } }, orderBy: { name: "asc" } });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Office" title="Roles" lede="ADMIN, STAFF, and USER. Only an admin can change which permissions a role holds." />
      {roles.map((role) => (
        <article className="card" key={role.id}>
          <h2>
            <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
          </h2>
          <p>{role.description}</p>
          <p className="muted">
            {role._count.users} people · {role._count.permissions} permissions
          </p>
        </article>
      ))}
    </main>
  );
}
