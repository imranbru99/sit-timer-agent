import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New person", robots: { index: false, follow: false } };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const visible = isAdmin(actor) ? roles : roles.filter((role) => role.name !== "ADMIN");
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Office" title="New person" lede="Staff can create a member or staff account. Staff cannot assign admin." />
      <UserForm roles={visible.map((role) => ({ id: role.id, name: role.name }))} />
    </main>
  );
}
