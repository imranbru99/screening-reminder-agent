import type { PrismaClient } from "@prisma/client";
import { formatDay } from "./format";
import { classify, sameDay, shouldOpenReminder } from "./window";

type SyncResult = {
  enabled: boolean;
  opened: number;
  closed: number;
  already: number;
  later: number;
  due: number;
  message: string;
};

async function notifyReminder(
  db: PrismaClient,
  screening: { id: string; name: string; nextDue: Date; holderId: string | null },
) {
  const desk = await db.user.findMany({
    where: {
      active: true,
      role: { permissions: { some: { permission: { key: "desk.access" } } } },
    },
    select: { id: true },
  });
  const rows = desk.map((person) => ({
    userId: person.id,
    href: `/desk/screenings/${screening.id}`,
  }));
  const seen = new Set(rows.map((row) => row.userId));
  if (screening.holderId && !seen.has(screening.holderId)) {
    rows.push({ userId: screening.holderId, href: `/me/screenings/${screening.id}` });
  }
  if (!rows.length) return;
  const when = formatDay(screening.nextDue);
  await db.notification.createMany({
    data: rows.map((row) => ({
      userId: row.userId,
      title: `Reminder due: ${screening.name}`,
      body: `${screening.name} falls within 30 days of its next-due date (${when}). Confirm the date with your clinic.`,
      href: row.href,
    })),
  });
}

export async function syncDueReminders(db: PrismaClient, actorId?: string | null): Promise<SyncResult> {
  const today = new Date();
  const setting = await db.setting.findUnique({ where: { key: "reminderEnabled" } });
  const enabled = (setting?.value ?? "true") === "true";
  const screenings = await db.screening.findMany();
  const later = screenings.filter((row) => row.status === "scheduled" && classify(row.nextDue, today).kind === "later").length;
  const due = screenings.filter((row) => row.status === "scheduled" && classify(row.nextDue, today).inWindow).length;

  if (!enabled) {
    const message =
      "reminderEnabled is off. SCREEN_DUE did not write reminders. Dates inside 30 days still show on the desk. Confirm the date with your clinic.";
    await db.auditLog.create({
      data: {
        userId: actorId || null,
        action: "job.screen_due",
        entityType: "Job",
        meta: JSON.stringify({ enabled: false, due, later }),
      },
    });
    return { enabled, opened: 0, closed: 0, already: 0, later, due, message };
  }

  let closed = 0;
  const hanging = await db.reminder.findMany({
    where: { state: { in: ["open", "acknowledged"] } },
    include: { screening: true },
  });
  for (const reminder of hanging) {
    const keep =
      shouldOpenReminder(reminder.screening.status, reminder.screening.nextDue, today) &&
      sameDay(reminder.dueOn, reminder.screening.nextDue);
    if (!keep) {
      await db.reminder.update({ where: { id: reminder.id }, data: { state: "closed" } });
      closed += 1;
    }
  }

  let opened = 0;
  let already = 0;
  for (const screening of screenings) {
    if (!shouldOpenReminder(screening.status, screening.nextDue, today)) continue;
    const existing = await db.reminder.findFirst({
      where: { screeningId: screening.id, state: { in: ["open", "acknowledged"] } },
    });
    if (existing && sameDay(existing.dueOn, screening.nextDue)) {
      already += 1;
      continue;
    }
    await db.reminder.create({
      data: {
        screeningId: screening.id,
        dueOn: screening.nextDue,
        state: "open",
        note: "Confirm the date with your clinic.",
      },
    });
    opened += 1;
    await notifyReminder(db, screening);
  }

  const message = `SCREEN_DUE finished. Opened ${opened} reminder${opened === 1 ? "" : "s"}. ${already} already open. Closed ${closed}. ${later} scheduled date${later === 1 ? "" : "s"} ${later === 1 ? "is" : "are"} later than 30 days. Confirm the date with your clinic.`;
  await db.auditLog.create({
    data: {
      userId: actorId || null,
      action: "job.screen_due",
      entityType: "Job",
      meta: JSON.stringify({ enabled: true, opened, already, closed, later, due }),
    },
  });
  return { enabled, opened, closed, already, later, due, message };
}
