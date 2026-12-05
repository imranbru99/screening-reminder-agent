import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmLine, Flash, PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";

export const metadata: Metadata = { title: "Reminders" };

export default async function RemindersPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const state = one(query.state) || "open";
  const rows = await prisma.reminder.findMany({
    where: state === "all" ? undefined : { state },
    include: { screening: true },
    orderBy: { dueOn: "asc" },
  });
  return (
    <>
      <PageHead kicker="Reminders" title="Rows SCREEN_DUE opened." lede="A reminder exists when a scheduled date is inside 30 days and reminderEnabled allowed the job to write it." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <div className="cluster">
        {["open", "acknowledged", "closed", "all"].map((item) => (
          <Link key={item} className={item === state ? "btn btn-primary" : "btn"} href={item === "open" ? "/desk/reminders" : `/desk/reminders?state=${item}`}>{item}</Link>
        ))}
      </div>
      <div className="stack">
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <h2><Link href={`/desk/reminders/${row.id}`}>{row.screening.name}</Link></h2>
            <p>{formatDay(row.dueOn)} · {row.state}</p>
            <p>{row.note}</p>
          </article>
        ))}
        {!rows.length ? <p>No reminders in this state.</p> : null}
      </div>
      <ConfirmLine />
    </>
  );
}
