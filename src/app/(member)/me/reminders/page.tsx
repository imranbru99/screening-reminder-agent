import type { Metadata } from "next";
import { ConfirmLine, PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Your reminders" };

export default async function MemberReminders() {
  const user = await requireMember();
  const rows = await prisma.reminder.findMany({
    where: { screening: { holderId: user.id }, state: { not: "closed" } },
    include: { screening: true },
    orderBy: { dueOn: "asc" },
  });
  return (
    <>
      <PageHead kicker="Reminders" title="Open reminders on your dates." lede="A reminder is due when today is within 30 days of the next-due date and the desk left the row scheduled." />
      <div className="stack">
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <h2>{row.screening.name}</h2>
            <p>{formatDay(row.dueOn)} · {row.state}</p>
            <p>{row.note}</p>
          </article>
        ))}
        {!rows.length ? <p>No open reminder is linked to this login.</p> : null}
      </div>
      <ConfirmLine />
    </>
  );
}
