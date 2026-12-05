import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Journal",
  description: "Essays on the exam-gray desk, the round clock, worry marks, and the Sit Timer CSV.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Journal" title="Notes from the hall desk" lede="These posts explain the product. They are not a clinic and they are not a set of instructions for a crisis." />
      <div className="stack">
        {posts.map((post) => (
          <article className="card" key={post.id}>
            <p className="kicker">
              {longDate(post.publishedAt)} · {post.authorName}
            </p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
        {posts.length === 0 ? <p className="muted">The journal has no published posts yet.</p> : null}
      </div>
    </main>
  );
}
