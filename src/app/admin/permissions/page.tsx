import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Permissions", robots: { index: false, follow: false } };

export default async function PermissionsPage() {
  await requireDesk();
  const [permissions, roles] = await Promise.all([
    prisma.permission.findMany({ orderBy: { key: "asc" }, include: { roles: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Office" title="Permission matrix" lede="Staff are missing users.delete and roles.write on a fresh install." />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Permission</th>
              {roles.map((role) => (
                <th key={role.id}>{role.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissions.map((permission) => (
              <tr key={permission.id}>
                <td>
                  {permission.name}
                  <div className="muted">{permission.key}</div>
                </td>
                {roles.map((role) => (
                  <td key={role.id}>{permission.roles.some((link) => link.roleId === role.id) ? "Yes" : "No"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
