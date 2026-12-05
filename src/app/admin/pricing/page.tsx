import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/bits";
import { PlanForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deletePlan } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Pricing office", robots: { index: false, follow: false } };

export default async function AdminPricingPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Office" title="Pricing text" lede="These plans are descriptions. There is no checkout." />
      <Flash saved={query.saved} error={query.error} />
      {plans.map((plan) => (
        <article className="card stack" key={plan.id}>
          <h2>
            {plan.name} · {plan.price}
          </h2>
          <p>{plan.description}</p>
          <form action={deletePlan}>
            <input type="hidden" name="id" value={plan.id} />
            <label className="check">
              <input name="confirm" type="checkbox" />
              Remove
            </label>
            <button className="btn btn-danger" type="submit">
              Delete plan
            </button>
          </form>
        </article>
      ))}
      <PlanForm />
    </main>
  );
}
