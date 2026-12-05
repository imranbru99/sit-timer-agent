import type { Metadata } from "next";
import Link from "next/link";
import { RoundClock } from "@/components/clock";
import { BOUNDARY, EXAMPLE_LINE } from "@/lib/copy";
import { prisma } from "@/lib/db";
import { longDate } from "@/lib/dates";

export const metadata: Metadata = {
  title: { absolute: "Sit Timer · Exam-gray desk and a round clock" },
  description:
    "Sit Timer stores planned minutes, minutes sat, worry before, and worry after. SIT_CHANGE files Sat 25 of 30. Worry change -3. for that worked example.",
};

export default async function HomePage() {
  const [posts, quotes, plans] = await Promise.all([
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Sit Timer",
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web",
    description: BOUNDARY,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <main id="main" className="wrap page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div>
          <p className="kicker">Exam-gray desk</p>
          <h1>Sit with the round clock, then write four numbers.</h1>
          <p className="lede">
            A sit on this desk stores planned minutes, the minutes you actually sat, worry before, and worry after. Both
            worry marks are whole numbers from 0 to 10. The change is after minus before.
          </p>
          <p className="sentence">{EXAMPLE_LINE}</p>
          <p className="muted">
            That sentence is the worked example: planned 30, sat 25, worry before 8, worry after 5. The minus stays on
            the change. {BOUNDARY}
          </p>
          <div className="row-actions">
            <Link className="btn btn-slate" href="/register">
              Open a desk
            </Link>
            <Link className="btn btn-quiet" href="/how-it-works">
              How a sit is filed
            </Link>
          </div>
        </div>
        <RoundClock planned={30} sat={25} label="Round clock showing 25 minutes sat of 30 planned." />
      </section>

      <section className="stat-grid" aria-label="What a row stores">
        <article className="card">
          <h2>Planned minutes</h2>
          <p>The block you set before you sit. A common exam block is 30. The desk accepts 1 to 240.</p>
        </article>
        <article className="card">
          <h2>Minutes sat</h2>
          <p>The minutes you stayed. Twenty-five of a planned thirty is a complete record, not a failed one.</p>
        </article>
        <article className="card">
          <h2>Two worry marks</h2>
          <p>Worry before and worry after, each from 0 to 10. The desk subtracts them and keeps a minus sign when the result is negative.</p>
        </article>
      </section>

      <section className="page">
        <h2>From the chair to the sentence</h2>
        <div className="card-grid">
          <article className="card">
            <h3>1. Set the clock</h3>
            <p>The outer ring shows the minutes you planned. The hand shows the minutes you sat, on a one-hour face.</p>
          </article>
          <article className="card">
            <h3>2. Write the row</h3>
            <p>Save the four numbers and, if you want, an ordinary note. The desk queues a job named SIT_CHANGE.</p>
          </article>
          <article className="card">
            <h3>3. File the sentence</h3>
            <p>When sitEnabled is on, the job writes one line: Sat, of, and the worry change. Notes stay off that line.</p>
          </article>
        </div>
      </section>

      {quotes.length ? (
        <section>
          <h2>From other desks</h2>
          <div className="quote-grid">
            {quotes.map((quote) => (
              <blockquote className="card" key={quote.id}>
                <p>{quote.quote}</p>
                <footer>
                  <strong>{quote.name}</strong>
                  <div className="muted">{quote.role}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}

      {plans.length ? (
        <section className="page">
          <h2>Desks on this install</h2>
          <div className="plan-grid">
            {plans.map((plan) => (
              <article className={plan.highlighted ? "card plan highlight" : "card plan"} key={plan.id}>
                <h3>{plan.name}</h3>
                <p className="sentence">
                  {plan.price} <span className="muted">{plan.period}</span>
                </p>
                <p>{plan.description}</p>
              </article>
            ))}
          </div>
          <p>
            <Link href="/pricing">Read the full pricing page</Link>
          </p>
        </section>
      ) : null}

      {posts.length ? (
        <section>
          <h2>Journal</h2>
          <div className="card-grid">
            {posts.map((post) => (
              <article className="card" key={post.id}>
                <p className="kicker">{longDate(post.publishedAt)}</p>
                <h3>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p>{post.excerpt}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
