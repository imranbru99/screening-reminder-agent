export const APP_NAME = "Due Date Clinic";
export const APP_TAGLINE = "A date book for the next screening";
export const COOKIE = "due_date_session";
export const JOB_SCREEN_DUE = "SCREEN_DUE";
export const WINDOW_DAYS = 30;
export const CONFIRM = "Confirm the date with your clinic.";
export const DISCLAIMER =
  "Due Date Clinic keeps a screening name and a next-due date for the desk. It does not diagnose cancer or any other condition, interpret results, or read images. It is not a medical device and it does not replace your clinic.";

export const STATUSES = ["scheduled", "done"] as const;
export type ScreeningStatus = (typeof STATUSES)[number];

export const REMINDER_STATES = ["open", "acknowledged", "closed"] as const;

export const PERMISSIONS: { key: string; description: string }[] = [
  { key: "desk.access", description: "Open the date book desk." },
  { key: "screenings.write", description: "Enter and edit a screening name and next-due date." },
  { key: "screenings.delete", description: "Remove a screening from the book." },
  { key: "reminders.write", description: "Acknowledge or close a reminder." },
  { key: "admin.access", description: "Open the office." },
  { key: "users.read", description: "View logins." },
  { key: "users.write", description: "Create and edit logins." },
  { key: "users.delete", description: "Delete logins." },
  { key: "roles.read", description: "View roles and permissions." },
  { key: "roles.write", description: "Edit roles and their permissions." },
  { key: "audit.read", description: "Read the audit log." },
  { key: "jobs.run", description: "Enqueue and run SCREEN_DUE." },
  { key: "settings.write", description: "Change clinic settings, including reminderEnabled." },
  { key: "content.write", description: "Edit the journal, pricing, testimonials, and media notes." },
  { key: "csv.export", description: "Download the screening CSV." },
  { key: "member.access", description: "Open the personal date page." },
];

export const STAFF_DENIED = new Set(["users.delete", "roles.write"]);

export const FEATURES: { title: string; body: string }[] = [
  {
    title: "A name and a next-due date",
    body: "Staff type the screening name the clinic already uses, then pick the next date. The book stores those two facts and nothing clinical underneath them.",
  },
  {
    title: "Due inside 30 days",
    body: "A reminder is due when today is within 30 days of that date. A date farther ahead stays on the later list until the window reaches it.",
  },
  {
    title: "The reminderEnabled flag",
    body: "Turn the flag off and the SCREEN_DUE job stops writing reminder rows. The dates stay on the desk so the book does not go blank.",
  },
  {
    title: "Roles with a hard edge",
    body: "Administrators, staff, and chart holders each have a login. Staff cannot edit roles and cannot delete users.",
  },
  {
    title: "Words and dates only",
    body: "The date book does not open films, photos, or lab pictures. It does not interpret them, and it does not diagnose.",
  },
];
