import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";
import { lines, priceLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  return (
    <article className="wrap section">
      <PageHead
        kicker="Pricing"
        title="Pay for the desk, not for a diagnosis."
        lede="Every plan is the same date book. The difference is how many clerks share the login and whether the office wants the audit export."
      />
      <div className="grid-3">
        {plans.map((plan) => (
          <article className="card" key={plan.id}>
            <p className="kicker">{plan.highlighted ? "Highlighted" : plan.interval}</p>
            <h2>{plan.name}</h2>
            <p className="serif" style={{ fontSize: "1.8rem" }}>{priceLabel(plan.priceCents, plan.interval)}</p>
            <p>{plan.description}</p>
            <ul>{lines(plan.features).map((line) => <li key={line}>{line}</li>)}</ul>
          </article>
        ))}
      </div>
      <Disclaimer />
    </article>
  );
}
