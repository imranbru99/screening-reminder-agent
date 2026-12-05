# Due Date Clinic

Due Date Clinic is a navy-and-cream date book for screening names and next-due dates. Staff enter a name and a date. A reminder is due when today is within 30 days of that date. The page says to confirm the date with your clinic.

The app does not diagnose cancer or any other condition. It does not interpret results. It does not read images. Media notes in the office are filenames and captions only.

The `reminderEnabled` setting gates the `SCREEN_DUE` job. When the flag is off, the job finishes without writing reminder rows, and the dates stay visible on the desk. Staff can use the office, but they cannot edit roles and they cannot delete users.

Website: https://imrandev.bd

## Features

- **SCREEN_DUE.** The job walks scheduled rows. When today is within 30 days of the next-due date and reminderEnabled is on, it opens a reminder and leaves a notice.
- **CSV for the book.** Staff with export permission can download the screening name, next-due date, window, status, and holder. The file is a ledger, not an image set.
- **What it does.** Each feature stays inside names, dates, reminders, and the office around them.
- **How it works.** On the desk, choose New screening. Type the screening name and pick the next-due date. Status starts as scheduled.
- **The window does the comparing.** A reminder is due when today is within 30 days of that date. Thirty-one days or more ahead is later. The comparison counts calendar days, not hours.
- **SCREEN_DUE writes the reminder.** If reminderEnabled is on, the job opens one reminder for that date and notifies the desk. If the flag is off, the date still shows and no reminder row is written.
- **You confirm it with the clinic.** The page repeats one instruction: confirm the date with your clinic. Mark the row done when the visit is finished so the open reminder closes.
- **A name and a next-due date.** Staff type the screening name the clinic already uses, then pick the next date. The book stores those two facts and nothing clinical underneath them.
- **Due inside 30 days.** A reminder is due when today is within 30 days of that date. A date farther ahead stays on the later list until the window reaches it.
- **The reminderEnabled flag.** Turn the flag off and the SCREEN_DUE job stops writing reminder rows. The dates stay on the desk so the book does not go blank.
- **Roles with a hard edge.** Administrators, staff, and chart holders each have a login. Staff cannot edit roles and cannot delete users.
- **Words and dates only.** The date book does not open films, photos, or lab pictures. It does not interpret them, and it does not diagnose.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, Prisma with SQLite, bcryptjs passwords, and jose httpOnly JWT sessions. Roles are ADMIN, STAFF, and USER.

## Run

```bash
npm install
npx prisma db push
npx prisma db seed
npm run build
npm run dev
```

`npm run jobs` processes pending `SCREEN_DUE` jobs from the command line. The office can enqueue and run the same queue.

## Seeded logins

- admin@duedate.test / Admin12345!
- staff@duedate.test / Staff12345!
- user@duedate.test / User12345!

The seed writes one scheduled screening inside the 30-day window (Hearing check, 12 days ahead) and one scheduled screening later than 30 days (Vision check, 75 days ahead). Both are linked to the chart holder. The hearing check has an open reminder. The vision check does not.

## Desk habit

1. Enter the screening name the clinic already uses.
2. Pick the next-due date.
3. Save. `SCREEN_DUE` opens a reminder only when the date is within 30 days and `reminderEnabled` is on.
4. Confirm the date with your clinic.
5. Mark the row done when that date is finished.

## Disclaimer

Due Date Clinic keeps a screening name and a next-due date for the desk. It does not diagnose cancer or any other condition, interpret results, or read images. It is not a medical device and it does not replace your clinic. Confirm the date with your clinic.

Contact Imran Ahmed, me@imrandev.bd, https://github.com/imranbru99

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
