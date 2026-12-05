import { STATUSES, type ScreeningStatus } from "./constants";

export function text(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

export function parseEmail(value: string): Parsed<string> {
  const email = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email." };
  return { ok: true, value: email };
}

export function parsePassword(value: string): Parsed<string> {
  if (value.length < 8) return { ok: false, error: "Use at least 8 characters." };
  if (value.length > 72) return { ok: false, error: "Passwords must be 72 characters or fewer." };
  return { ok: true, value };
}

export function requireText(value: string, label: string, min: number, max: number): Parsed<string> {
  const v = value.trim();
  if (v.length < min) return { ok: false, error: `${label} must be at least ${min} characters.` };
  if (v.length > max) return { ok: false, error: `${label} must be ${max} characters or fewer.` };
  return { ok: true, value: v };
}

export function parseStatus(value: string): Parsed<ScreeningStatus> {
  if ((STATUSES as readonly string[]).includes(value)) return { ok: true, value: value as ScreeningStatus };
  return { ok: false, error: "Status must be scheduled or done." };
}

export function parseDay(value: string): Parsed<Date> {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return { ok: false, error: "Choose a next-due date." };
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1990 || year > 2200) return { ok: false, error: "Choose a next-due date between 1990 and 2200." };
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return { ok: false, error: "That next-due date is not a real calendar day." };
  }
  return { ok: true, value: date };
}

export function safeNext(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) return "";
  return value;
}

export function safeReturn(value: string, fallback: string) {
  if (value.includes("://") || value.includes("\\") || value.startsWith("//")) return fallback;
  if (value.startsWith("/desk") || value.startsWith("/admin") || value.startsWith("/me")) return value;
  return fallback;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
