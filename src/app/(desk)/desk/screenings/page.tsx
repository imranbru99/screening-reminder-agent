import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead, ScreeningTable } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { screeningInclude } from "@/lib/screenings";
import { classify } from "@/lib/window";

export const metadata: Metadata = { title: "Screenings" };

export default async function ScreeningsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const q = one(query.q).toLowerCase();
  const status = one(query.status);
  const window = one(query.window);
  const rows = await prisma.screening.findMany({ include: screeningInclude, orderBy: { nextDue: "asc" } });
  const filtered = rows.filter((row) => {
    if (q && !row.name.toLowerCase().includes(q) && !(row.holder?.name || "").toLowerCase().includes(q)) return false;
    if (status && row.status !== status) return false;
    if (window && classify(row.nextDue).kind !== window) return false;
    return true;
  });
  return (
    <>
      <PageHead kicker="Desk" title="Screenings" lede="Each row is a name and a next-due date. Status is scheduled or done." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <form className="cluster" method="get">
        <label>Search<input name="q" defaultValue={one(query.q)} placeholder="Name or holder" /></label>
        <label>Status
          <select name="status" defaultValue={status}>
            <option value="">Any</option>
            <option value="scheduled">scheduled</option>
            <option value="done">done</option>
          </select>
        </label>
        <label>Window
          <select name="window" defaultValue={window}>
            <option value="">Any</option>
            <option value="due">due</option>
            <option value="later">later</option>
            <option value="earlier">outside, past</option>
          </select>
        </label>
        <button className="btn" type="submit">Filter</button>
        <Link className="btn btn-primary" href="/desk/screenings/new">New screening</Link>
      </form>
      <ScreeningTable rows={filtered} hrefBase="/desk/screenings" />
    </>
  );
}
