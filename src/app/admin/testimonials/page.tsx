import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/bits";
import { TestimonialForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deleteTestimonial } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Quotes", robots: { index: false, follow: false } };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Office" title="Quotes" />
      <Flash saved={query.saved} error={query.error} />
      {quotes.map((quote) => (
        <article className="card stack" key={quote.id}>
          <p>{quote.quote}</p>
          <p className="muted">
            {quote.name} · {quote.role} · {quote.published ? "Published" : "Hidden"}
          </p>
          <form action={deleteTestimonial}>
            <input type="hidden" name="id" value={quote.id} />
            <label className="check">
              <input name="confirm" type="checkbox" />
              Remove
            </label>
            <button className="btn btn-danger" type="submit">
              Delete quote
            </button>
          </form>
        </article>
      ))}
      <TestimonialForm />
    </main>
  );
}
