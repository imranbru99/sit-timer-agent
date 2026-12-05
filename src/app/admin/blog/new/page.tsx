import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { BlogForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New post", robots: { index: false, follow: false } };

export default async function NewPostPage() {
  const actor = await requirePermission("blog.write");
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Journal" title="New post" />
      <BlogForm authorName={actor.name} published />
    </main>
  );
}
