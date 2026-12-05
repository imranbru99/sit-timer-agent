import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Flash, PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import { saveRole } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Role", robots: { index: false, follow: false } };

export default async function RolePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requireDesk();
  if (!isAdmin(actor)) redirect("/forbidden");
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Role" title={role.name} lede="This form is admin-only. The save action also refuses staff." />
      <Flash saved={query.saved} error={query.error} />
      <form action={saveRole} className="stack card">
        <input type="hidden" name="id" value={role.id} />
        <label>
          Description
          <textarea name="description" defaultValue={role.description} required />
        </label>
        {permissions.map((permission) => (
          <label className="check" key={permission.id}>
            <input name="permissionId" type="checkbox" value={permission.id} defaultChecked={selected.has(permission.id)} />
            <span>
              <strong>{permission.name}</strong>
              <span className="muted"> {permission.key}</span>
              <span className="muted"> — {permission.description}</span>
            </span>
          </label>
        ))}
        <button className="btn btn-slate" type="submit">
          Save role
        </button>
      </form>
    </main>
  );
}
