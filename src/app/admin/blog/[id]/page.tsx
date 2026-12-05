import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash, PageHead } from "@/components/bits";
import { BlogForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deletePost } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Edit post", robots: { index: false, follow: false } };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker={post.published ? "Published" : "Draft"} title={post.title} />
      <Flash saved={query.saved} error={query.error} />
      <BlogForm
        id={post.id}
        title={post.title}
        slug={post.slug}
        excerpt={post.excerpt}
        content={post.content}
        authorName={post.authorName}
        published={post.published}
      />
      <form action={deletePost} className="card stack">
        <input type="hidden" name="id" value={post.id} />
        <label className="check">
          <input name="confirm" type="checkbox" />
          Remove this post
        </label>
        <button className="btn btn-danger" type="submit">
          Delete post
        </button>
      </form>
    </main>
  );
}
