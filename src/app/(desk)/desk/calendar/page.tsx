import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmLine, PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { addDays, startOfDay } from "@/lib/window";

export const metadata: Metadata = { title: "Calendar" };

function weekStart(date: Date) {
  const copy = startOfDay(date);
  const mondayOffset = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - mondayOffset);
  return copy;
}

export default async function CalendarPage() {
  const rows = await prisma.screening.findMany({ orderBy: { nextDue: "asc" } });
  const start = weekStart(new Date());
  const end = addDays(start, 91);
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    if (row.nextDue < start || row.nextDue > end) continue;
    const key = formatDay(weekStart(row.nextDue));
    const list = groups.get(key) || [];
    list.push(row);
    groups.set(key, list);
  }
  return (
    <>
      <PageHead kicker="Calendar" title="The next twelve weeks." lede="Screenings land on the week of their next-due date. This is a list, not an image of a chart." />
      {[...groups.entries()].map(([week, items]) => (
        <section key={week} className="card" style={{ marginBottom: "0.8rem" }}>
          <h2>Week of {week}</h2>
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <Link href={`/desk/screenings/${item.id}`}>{item.name}</Link> · {formatDay(item.nextDue)} · {item.status}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!groups.size ? <p>No screening dates fall in the next twelve weeks.</p> : null}
      <ConfirmLine />
    </>
  );
}
