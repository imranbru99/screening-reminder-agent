"use server";

import { revalidatePath } from "next/cache";
import { hasPerm } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { CONFIRM, JOB_SCREEN_DUE } from "@/lib/constants";
import { enqueueJob, processPendingJobs } from "@/lib/jobs";
import { prisma } from "@/lib/prisma";
import { go } from "@/lib/redirects";
import { requireUser } from "@/lib/session";
import { parseDay, parseStatus, requireText, safeReturn, text } from "@/lib/validators";

function refresh() {
  revalidatePath("/desk");
  revalidatePath("/admin");
  revalidatePath("/me");
}

async function requireWriter() {
  const user = await requireUser();
  if (!hasPerm(user, "screenings.write")) {
    go("/me", "error", "The desk enters screening names and next-due dates.");
  }
  return user;
}

async function runScreenDue(userId: string) {
  await enqueueJob(JOB_SCREEN_DUE, { requestedBy: userId }, userId);
  return processPendingJobs();
}

async function holderOrNull(raw: string, back: string) {
  if (!raw) return null;
  const holder = await prisma.user.findUnique({ where: { id: raw } });
  if (!holder || !holder.active) go(back, "error", "Choose an active holder, or leave the field unassigned.");
  return holder.id;
}

export async function createScreening(formData: FormData) {
  const user = await requireWriter();
  const back = safeReturn(text(formData.get("returnTo")), "/desk/screenings/new");
  const name = requireText(text(formData.get("name")), "Screening name", 2, 120);
  const nextDue = parseDay(text(formData.get("nextDue")));
  const status = parseStatus(text(formData.get("status")) || "scheduled");
  const notes = text(formData.get("notes")).slice(0, 2000);
  if (!name.ok) go(back, "error", name.error);
  if (!nextDue.ok) go(back, "error", nextDue.error);
  if (!status.ok) go(back, "error", status.error);
  const holderId = await holderOrNull(text(formData.get("holderId")), back);

  const screening = await prisma.screening.create({
    data: {
      name: name.value,
      nextDue: nextDue.value,
      status: status.value,
      notes,
      holderId,
      enteredById: user.id,
    },
  });
  await writeAudit({
    userId: user.id,
    action: "screening.create",
    entityType: "Screening",
    entityId: screening.id,
    meta: { name: screening.name, status: screening.status },
  });
  const run = await runScreenDue(user.id);
  refresh();
  const detail = run.jobs.at(-1)?.detail || "SCREEN_DUE is queued.";
  go(`/desk/screenings/${screening.id}`, "notice", `Saved ${screening.name}. ${detail} ${CONFIRM}`);
}

export async function updateScreening(formData: FormData) {
  const user = await requireWriter();
  const id = text(formData.get("id"));
  const back = safeReturn(text(formData.get("returnTo")), `/desk/screenings/${id}/edit`);
  const existing = await prisma.screening.findUnique({ where: { id } });
  if (!existing) go("/desk/screenings", "error", "That screening is no longer on the book.");
  const name = requireText(text(formData.get("name")), "Screening name", 2, 120);
  const nextDue = parseDay(text(formData.get("nextDue")));
  const status = parseStatus(text(formData.get("status")));
  const notes = text(formData.get("notes")).slice(0, 2000);
  if (!name.ok) go(back, "error", name.error);
  if (!nextDue.ok) go(back, "error", nextDue.error);
  if (!status.ok) go(back, "error", status.error);
  const holderId = await holderOrNull(text(formData.get("holderId")), back);

  await prisma.screening.update({
    where: { id },
    data: { name: name.value, nextDue: nextDue.value, status: status.value, notes, holderId },
  });
  await writeAudit({
    userId: user.id,
    action: "screening.update",
    entityType: "Screening",
    entityId: id,
    meta: { name: name.value, status: status.value },
  });
  const run = await runScreenDue(user.id);
  refresh();
  const dest = back.startsWith("/admin") ? `/admin/screenings/${id}` : `/desk/screenings/${id}`;
  const detail = run.jobs.at(-1)?.detail || "";
  go(dest, "notice", `Updated ${name.value}. ${detail} ${CONFIRM}`);
}

export async function setScreeningStatus(formData: FormData) {
  const user = await requireWriter();
  const id = text(formData.get("id"));
  const back = safeReturn(text(formData.get("returnTo")), `/desk/screenings/${id}`);
  const status = parseStatus(text(formData.get("status")));
  if (!status.ok) go(back, "error", status.error);
  const existing = await prisma.screening.findUnique({ where: { id } });
  if (!existing) go("/desk/screenings", "error", "That screening is no longer on the book.");
  await prisma.screening.update({ where: { id }, data: { status: status.value } });
  await writeAudit({
    userId: user.id,
    action: "screening.status",
    entityType: "Screening",
    entityId: id,
    meta: { status: status.value },
  });
  await runScreenDue(user.id);
  refresh();
  const note = status.value === "done" ? "Marked done. An open reminder for this date will close." : "Marked scheduled.";
  go(back, "notice", `${note} ${CONFIRM}`);
}

export async function deleteScreening(formData: FormData) {
  const user = await requireUser();
  const id = text(formData.get("id"));
  const back = safeReturn(text(formData.get("returnTo")), "/desk/screenings");
  if (!hasPerm(user, "screenings.delete")) go(back, "error", "You cannot remove a screening.");
  const existing = await prisma.screening.findUnique({ where: { id } });
  if (!existing) go("/desk/screenings", "error", "That screening is already gone.");
  await prisma.screening.delete({ where: { id } });
  await writeAudit({
    userId: user.id,
    action: "screening.delete",
    entityType: "Screening",
    entityId: id,
    meta: { name: existing.name },
  });
  refresh();
  const dest = back.startsWith("/admin") ? "/admin/screenings" : "/desk/screenings";
  go(dest, "notice", `Removed ${existing.name} from the date book.`);
}

export async function setReminderState(formData: FormData) {
  const user = await requireUser();
  const id = text(formData.get("id"));
  const state = text(formData.get("state"));
  const back = safeReturn(text(formData.get("returnTo")), "/desk/reminders");
  if (!hasPerm(user, "reminders.write")) go(back, "error", "You cannot change a reminder.");
  if (state !== "acknowledged" && state !== "closed" && state !== "open") {
    go(back, "error", "Reminder state must be open, acknowledged, or closed.");
  }
  const reminder = await prisma.reminder.findUnique({ where: { id } });
  if (!reminder) go("/desk/reminders", "error", "That reminder is no longer on the list.");
  await prisma.reminder.update({ where: { id }, data: { state } });
  await writeAudit({
    userId: user.id,
    action: "reminder.state",
    entityType: "Reminder",
    entityId: id,
    meta: { state },
  });
  refresh();
  go(back, "notice", `Reminder marked ${state}. ${CONFIRM}`);
}

export async function enqueueScreenDue() {
  const user = await requireUser();
  if (!hasPerm(user, "jobs.run")) go("/desk", "error", "Your role cannot run SCREEN_DUE.");
  await enqueueJob(JOB_SCREEN_DUE, { requestedBy: user.id }, user.id);
  go("/admin/jobs", "notice", "SCREEN_DUE is on the queue.");
}

export async function runQueuedJobs() {
  const user = await requireUser();
  if (!hasPerm(user, "jobs.run")) go("/desk", "error", "Your role cannot run jobs.");
  const result = await processPendingJobs();
  await writeAudit({
    userId: user.id,
    action: "job.process",
    entityType: "Job",
    meta: { processed: result.processed },
  });
  refresh();
  const detail = result.jobs.map((job) => job.detail).filter(Boolean).join(" ") || "No pending jobs were waiting.";
  go("/admin/jobs", "notice", detail);
}

export async function markNotificationRead(formData: FormData) {
  const user = await requireUser();
  const id = text(formData.get("id"));
  const back = safeReturn(text(formData.get("returnTo")), hasPerm(user, "desk.access") ? "/desk/notifications" : "/me/notifications");
  if (id === "all") {
    await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  } else {
    await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { read: true } });
  }
  go(back, "notice", id === "all" ? "All of your notices are marked read." : "Marked read.");
}
