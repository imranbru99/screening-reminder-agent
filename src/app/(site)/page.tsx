import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmLine, Disclaimer, TodayStamp } from "@/components/ui";
import { FEATURES } from "@/lib/constants";
import { formatDay, lines, priceLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { addDays } from "@/lib/window";

export const metadata: Metadata = { title: "Date book" };

export default async function HomePage() {
  const [plans, quotes] = await Promise.all([
    prisma.pricingPlan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { createdAt: "asc" }, take: 3 }),
  ]);
  const today = new Date();
  const due = addDays(today, 12);
  const later = addDays(today, 75);
  return (
    <div className="wrap section">
      <section className="hero">
        <div>
          <p className="kicker">Harbor Ledger date book</p>
          <h1>The next screening date, written once and watched for 30 days.</h1>
          <p className="lede">
            Staff enter a screening name and a next-due date. A reminder is due when today is within 30 days of that date.
            The page does not diagnose, and it does not read images.
          </p>
          <ConfirmLine />
          <div className="cluster">
            <Link className="btn btn-primary" href="/how-it-works">See the rule</Link>
            <Link className="btn" href="/login">Sign in to the desk</Link>
          </div>
        </div>
        <TodayStamp date={today} />
      </section>
      <section className="grid-2" style={{ marginTop: "1.4rem" }}>
        <article className="card ledger">
          <p className="kicker">Sample row · due</p>
          <h2>Hearing check</h2>
          <p>Next due {formatDay(due)}. Today is 12 days away, inside the window, so a reminder is due.</p>
        </article>
        <article className="card">
          <p className="kicker">Sample row · later</p>
          <h2>Vision check</h2>
          <p>Next due {formatDay(later)}. Today is 75 days away, so the date stays on the later list.</p>
        </article>
      </section>
      <section className="section">
        <h2>What the desk keeps</h2>
        <div className="grid-3">
          {FEATURES.map((feature) => (
            <article className="card" key={feature.title}>
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>From the practices using the book</h2>
        <div className="grid-3">
          {quotes.map((quote) => (
            <blockquote className="card" key={quote.id}>
              <p>“{quote.quote}”</p>
              <p className="hint">{quote.author}, {quote.role}, {quote.practice}</p>
            </blockquote>
          ))}
        </div>
      </section>
      <section className="section">
        <h2>Plans</h2>
        <div className="grid-3">
          {plans.map((plan) => (
            <article className="card" key={plan.id}>
              <p className="kicker">{plan.highlighted ? "Usual desk" : "Plan"}</p>
              <h3>{plan.name}</h3>
              <p>{priceLabel(plan.priceCents, plan.interval)}</p>
              <p>{plan.description}</p>
              <ul>{lines(plan.features).map((line) => <li key={line}>{line}</li>)}</ul>
            </article>
          ))}
        </div>
        <p><Link href="/pricing">Compare the plans</Link></p>
      </section>
      <Disclaimer />
    </div>
  );
}
