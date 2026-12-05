import { WINDOW_DAYS } from "./constants";

export function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  copy.setHours(12, 0, 0, 0);
  return copy;
}

export function daySpan(from: Date, to: Date) {
  const ms = startOfDay(to).getTime() - startOfDay(from).getTime();
  return Math.round(ms / 86_400_000);
}

export function sameDay(a: Date, b: Date) {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

/** A reminder is due when today is within 30 days of the next-due date. */
export function reminderDue(nextDue: Date, today = new Date()) {
  return Math.abs(daySpan(today, nextDue)) <= WINDOW_DAYS;
}

export function classify(nextDue: Date, today = new Date()) {
  const days = daySpan(today, nextDue);
  const inWindow = Math.abs(days) <= WINDOW_DAYS;
  const kind: "due" | "later" | "earlier" = inWindow ? "due" : days > 0 ? "later" : "earlier";
  return { days, inWindow, kind };
}

export function shouldOpenReminder(status: string, nextDue: Date, today = new Date()) {
  return status === "scheduled" && reminderDue(nextDue, today);
}

export function windowLabel(kind: "due" | "later" | "earlier", days: number) {
  if (kind === "due") {
    if (days === 0) return "Due · today";
    if (days > 0) return `Due · in ${days} day${days === 1 ? "" : "s"}`;
    const ago = Math.abs(days);
    return `Due · ${ago} day${ago === 1 ? "" : "s"} ago`;
  }
  if (kind === "later") return `Later · in ${days} days`;
  const ago = Math.abs(days);
  return `Outside · ${ago} days ago`;
}
