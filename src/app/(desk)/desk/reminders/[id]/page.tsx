import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmLine, Disclaimer, Flash } from "@/components/ui";
import { formatDay, formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { hasPerm } from "@/lib/access";
import { requireDesk } from "@/lib/session";
import { setReminderState } from "@/server/screening-actions";

export const metadata: Metadata = { title: "Reminder" };

export default async function ReminderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const user = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const reminder = await prisma.reminder.findUnique({ where: { id }, include: { screening: true } });
  if (!reminder) notFound();
  const back = `/desk/reminders/${id}`;
  return (
    <>
      <p className="kicker">{reminder.state}</p>
      <h1>{reminder.screening.name}</h1>
      <p className="lede">Reminder date {formatDay(reminder.dueOn)}. Written {formatWhen(reminder.createdAt)}.</p>
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <p>{reminder.note}</p>
      <p><Link href={`/desk/screenings/${reminder.screeningId}`}>Open the screening</Link></p>
      {hasPerm(user, "reminders.write") ? (
        <form className="cluster" action={setReminderState}>
          <input type="hidden" name="id" value={reminder.id} />
          <input type="hidden" name="returnTo" value={back} />
          <button className="btn" name="state" value="open" type="submit">Mark open</button>
          <button className="btn" name="state" value="acknowledged" type="submit">Acknowledge</button>
          <button className="btn btn-ghost" name="state" value="closed" type="submit">Close</button>
        </form>
      ) : null}
      <ConfirmLine />
      <Disclaimer />
    </>
  );
}
