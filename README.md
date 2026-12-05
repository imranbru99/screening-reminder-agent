# Due Date Clinic

Due Date Clinic is a navy-and-cream date book for screening names and next-due dates. Staff enter a name and a date. A reminder is due when today is within 30 days of that date. The page says to confirm the date with your clinic.

The app does not diagnose cancer or any other condition. It does not interpret results. It does not read images. Media notes in the office are filenames and captions only.

The `reminderEnabled` setting gates the `SCREEN_DUE` job. When the flag is off, the job finishes without writing reminder rows, and the dates stay visible on the desk. Staff can use the office, but they cannot edit roles and they cannot delete users.

Website: https://imrandev.bd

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
