import type { Metadata } from "next";
import Link from "next/link";
import { BarList, ConfirmLine, Disclaimer, Flash, TodayStamp, WindowChart, WindowPill } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { screeningInclude } from "@/lib/screenings";
import { reminderEnabled } from "@/lib/settings";
import { classify } from "@/lib/window";

export const metadata: Metadata = { title: "Today" };

export default async function DeskHome({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const enabled = await reminderEnabled();
  const rows = await prisma.screening.findMany({ include: screeningInclude, orderBy: { nextDue: "asc" } });
  const today = new Date();
  const due = rows.filter((row) => row.status === "scheduled" && classify(row.nextDue, today).inWindow);
  const later = rows.filter((row) => row.status === "scheduled" && classify(row.nextDue, today).kind === "later");
  const done = rows.filter((row) => row.status === "done");
  return (
    <>
      <div className="cluster" style={{ justifyContent: "space-between" }}>
        <div>
          <p className="kicker">Today · {formatDay(today)}</p>
          <h1>The date book</h1>
          <p className="lede">A reminder is due when today is within 30 days of the next-due date.</p>
        </div>
        <TodayStamp date={today} />
      </div>
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <p className={enabled ? "banner good" : "banner warn"}>
        reminderEnabled is {enabled ? "on" : "off"}.
        {enabled ? " SCREEN_DUE may open reminders." : " SCREEN_DUE will not write reminders."}
      </p>
      <div className="grid-3">
        <article className="stat"><strong>{due.length}</strong> Due inside 30 days</article>
        <article className="stat"><strong>{later.length}</strong> Later</article>
        <article className="stat"><strong>{done.length}</strong> Marked done</article>
      </div>
      <section className="section">
        <h2>Inside the window</h2>
        <WindowChart
          points={due.map((row) => ({
            id: row.id,
            name: row.name,
            days: classify(row.nextDue, today).days,
            href: `/desk/screenings/${row.id}`,
          }))}
        />
        <div className="stack" style={{ marginTop: "0.8rem" }}>
          {due.map((row) => (
            <article className="card" key={row.id}>
              <h3><Link href={`/desk/screenings/${row.id}`}>{row.name}</Link></h3>
              <p>{formatDay(row.nextDue)} · <WindowPill nextDue={row.nextDue} /></p>
              <p className="hint">{row.holder?.name || "Unassigned"}</p>
            </article>
          ))}
          {!due.length ? <p>No scheduled date is inside 30 days.</p> : null}
        </div>
      </section>
      <BarList rows={[{ label: "Due", value: due.length }, { label: "Later", value: later.length }, { label: "Done", value: done.length }]} />
      <div className="cluster" style={{ marginTop: "1rem" }}>
        <Link className="btn btn-primary" href="/desk/screenings/new">Enter a screening</Link>
        <Link className="btn" href="/desk/later">See later dates</Link>
      </div>
      <ConfirmLine />
      <Disclaimer />
    </>
  );
}
