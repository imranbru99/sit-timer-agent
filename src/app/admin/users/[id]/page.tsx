import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash, PageHead } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Person", robots: { index: false, follow: false } };

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true, _count: { select: { sits: true } } } });
  if (!user) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const visible = isAdmin(actor) ? roles : roles.filter((role) => role.name !== "ADMIN");
  const canEdit = isAdmin(actor) || user.role.name !== "ADMIN";
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker={user.role.name} title={user.name} lede={`${user.email} · ${user._count.sits} sits`} />
      <Flash saved={query.saved} error={query.error} />
      {canEdit ? (
        <UserForm
          id={user.id}
          name={user.name}
          email={user.email}
          phone={user.phone}
          address={user.address}
          roleId={user.roleId}
          active={user.active}
          notifyOnSit={user.notifyOnSit}
          roles={visible.map((role) => ({ id: role.id, name: role.name }))}
        />
      ) : (
        <p>Staff accounts cannot edit an admin.</p>
      )}
      {isAdmin(actor) ? (
        <form action={deleteUser} className="card stack">
          <input type="hidden" name="id" value={user.id} />
          <p>Deleting an account removes that person’s sits. Staff cannot run this action.</p>
          <label className="check">
            <input name="confirm" type="checkbox" />
            Delete this account
          </label>
          <button className="btn btn-danger" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="muted">Staff cannot delete accounts. The server action refuses the request.</p>
      )}
    </main>
  );
}
