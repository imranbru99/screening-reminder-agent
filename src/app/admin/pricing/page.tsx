import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { deletePlan, savePlan } from "@/server/content-actions";

export const metadata: Metadata = { title: "Pricing office" };

export default async function PricingAdmin({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHead kicker="Pricing" title="Plans" lede="Prices are stored in cents. Features are one per line." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {plans.map((plan) => (
        <form className="card stack" action={savePlan} key={plan.id} style={{ marginBottom: "0.8rem" }}>
          <input type="hidden" name="id" value={plan.id} />
          <label>Name<input name="name" required defaultValue={plan.name} /></label>
          <label>Slug<input name="slug" required defaultValue={plan.slug} /></label>
          <label>Price in cents<input name="priceCents" type="number" min={0} required defaultValue={plan.priceCents} /></label>
          <label>Interval
            <select name="interval" defaultValue={plan.interval}>
              <option value="month">month</option>
              <option value="year">year</option>
            </select>
          </label>
          <label>Sort<input name="sortOrder" type="number" defaultValue={plan.sortOrder} /></label>
          <label>Description<textarea name="description" required defaultValue={plan.description} /></label>
          <label>Features<textarea name="features" defaultValue={plan.features} /></label>
          <label className="check"><input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} /> Highlighted</label>
          <label className="check"><input type="checkbox" name="active" defaultChecked={plan.active} /> Active</label>
          <button className="btn btn-primary" type="submit">Save plan</button>
        </form>
      ))}
      <div className="cluster">
        {plans.map((plan) => (
          <form key={plan.id} action={deletePlan}>
            <input type="hidden" name="id" value={plan.id} />
            <button className="btn btn-danger" type="submit">Remove {plan.name}</button>
          </form>
        ))}
      </div>
      <h2>New plan</h2>
      <form className="card stack" action={savePlan}>
        <label>Name<input name="name" required /></label>
        <label>Slug<input name="slug" placeholder="Optional" /></label>
        <label>Price in cents<input name="priceCents" type="number" min={0} required defaultValue={0} /></label>
        <label>Interval
          <select name="interval" defaultValue="month"><option value="month">month</option><option value="year">year</option></select>
        </label>
        <label>Sort<input name="sortOrder" type="number" defaultValue={plans.length + 1} /></label>
        <label>Description<textarea name="description" required /></label>
        <label>Features<textarea name="features" /></label>
        <label className="check"><input type="checkbox" name="active" defaultChecked /> Active</label>
        <button className="btn btn-primary" type="submit">Add plan</button>
      </form>
    </>
  );
}
