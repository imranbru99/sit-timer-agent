import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Sit Timer plans are listed for this install. There is no checkout.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Pricing"
        title="Desks, not a checkout"
        lede="Plans describe who can use this install. Sit Timer does not take a card and does not start a subscription."
      />
      <div className="plan-grid">
        {plans.map((plan) => (
          <article className={plan.highlighted ? "card plan highlight" : "card plan"} key={plan.id}>
            <h2>{plan.name}</h2>
            <p className="sentence">
              {plan.price} <span className="muted">{plan.period}</span>
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features
                .split("\n")
                .filter(Boolean)
                .map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
            </ul>
          </article>
        ))}
      </div>
      <p>
        Ask the office through the <Link href="/contact">contact form</Link>. The message is stored here. It is not emailed.
      </p>
    </main>
  );
}
