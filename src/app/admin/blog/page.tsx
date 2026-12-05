import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Journal office", robots: { index: false, follow: false } };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Journal" title="Posts" />
      <Flash saved={query.saved} />
      {posts.map((post) => (
        <article className="card" key={post.id}>
          <h2>
            <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
          </h2>
          <p className="muted">{post.published ? "Published" : "Draft"} · {post.slug}</p>
        </article>
      ))}
      <Link className="btn btn-slate" href="/admin/blog/new">
        New post
      </Link>
    </main>
  );
}
