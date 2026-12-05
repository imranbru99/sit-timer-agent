import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/bits";
import { MediaForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deleteMedia } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Media register", robots: { index: false, follow: false } };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Office" title="Media register" lede="Names and paths only. This page does not upload a file." />
      <Flash saved={query.saved} error={query.error} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Path</th>
              <th>Mime</th>
              <th>Note</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {assets.map((asset) => (
              <tr key={asset.id}>
                <td>{asset.name}</td>
                <td>{asset.path}</td>
                <td>{asset.mime}</td>
                <td>{asset.note}</td>
                <td>
                  <form action={deleteMedia}>
                    <input type="hidden" name="id" value={asset.id} />
                    <label className="check">
                      <input name="confirm" type="checkbox" />
                      Remove
                    </label>
                    <button className="btn btn-danger" type="submit">
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <MediaForm />
    </main>
  );
}
