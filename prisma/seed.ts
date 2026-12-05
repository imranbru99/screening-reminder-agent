import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PERMISSIONS, STAFF_DENIED } from "../src/lib/constants";
import { loadEnv } from "../src/lib/load-env";
import { syncDueReminders } from "../src/lib/reminders";
import { addDays, reminderDue } from "../src/lib/window";

loadEnv();

const prisma = new PrismaClient();

function noon(offset: number) {
  return addDays(new Date(), offset);
}

async function main() {
  await prisma.reminder.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.screening.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.job.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();

  const permissions = await Promise.all(PERMISSIONS.map((permission) => prisma.permission.create({ data: permission })));

  async function makeRole(key: string, name: string, description: string, allow: (permKey: string) => boolean) {
    const role = await prisma.role.create({ data: { key, name, description } });
    const links = permissions.filter((permission) => allow(permission.key));
    if (links.length) {
      await prisma.rolePermission.createMany({
        data: links.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
      });
    }
    return role;
  }

  const adminRole = await makeRole(
    "ADMIN",
    "Administrator",
    "Full office: the date book, roles, user deletion, reminderEnabled, and SCREEN_DUE.",
    () => true,
  );
  const staffRole = await makeRole(
    "STAFF",
    "Date-book clerk",
    "Runs the desk and the office, without editing roles or deleting logins.",
    (key) => !STAFF_DENIED.has(key) && key !== "member.access",
  );
  const userRole = await makeRole(
    "USER",
    "Chart holder",
    "Sees screening dates linked to this login. Cannot change them.",
    (key) => key === "member.access",
  );

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@duedate.test",
      name: "Amira Rahman",
      passwordHash: adminHash,
      roleId: adminRole.id,
      title: "Practice lead",
      phone: "(555) 014-3031",
      theme: "light",
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@duedate.test",
      name: "Jonah Ellis",
      passwordHash: staffHash,
      roleId: staffRole.id,
      title: "Date-book clerk",
      phone: "(555) 014-3032",
      theme: "system",
    },
  });
  const holder = await prisma.user.create({
    data: {
      email: "user@duedate.test",
      name: "Priya Shah",
      passwordHash: userHash,
      roleId: userRole.id,
      title: "Chart holder",
      phone: "(555) 014-3048",
      theme: "light",
    },
  });

  const settings: [string, string][] = [
    ["reminderEnabled", "true"],
    ["clinicName", "Due Date Clinic"],
    ["clinicPhone", "(555) 014-3030"],
    ["clinicAddress", "30 Harbor Ledger, Suite 4"],
    ["clinicHours", "Monday to Friday, 8:00 to 16:30"],
  ];
  await prisma.setting.createMany({ data: settings.map(([key, value]) => ({ key, value })) });

  const dueDate = noon(12);
  const laterDate = noon(75);
  if (!reminderDue(dueDate)) throw new Error("Seed due date is not inside 30 days.");
  if (reminderDue(laterDate)) throw new Error("Seed later date should sit outside 30 days.");

  const hearing = await prisma.screening.create({
    data: {
      name: "Hearing check",
      nextDue: dueDate,
      status: "scheduled",
      notes: "Desk label only. The date was copied from the clinic card.",
      holderId: holder.id,
      enteredById: staff.id,
    },
  });
  const vision = await prisma.screening.create({
    data: {
      name: "Vision check",
      nextDue: laterDate,
      status: "scheduled",
      notes: "This date is later than 30 days, so it should not open a reminder yet.",
      holderId: holder.id,
      enteredById: staff.id,
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        userId: staff.id,
        action: "screening.create",
        entityType: "Screening",
        entityId: hearing.id,
        meta: JSON.stringify({ name: hearing.name }),
      },
      {
        userId: staff.id,
        action: "screening.create",
        entityType: "Screening",
        entityId: vision.id,
        meta: JSON.stringify({ name: vision.name }),
      },
    ],
  });

  const result = await syncDueReminders(prisma, admin.id);
  if (result.opened !== 1) throw new Error(`Expected to open 1 reminder, opened ${result.opened}.`);
  if (result.later !== 1) throw new Error(`Expected 1 later screening, saw ${result.later}.`);
  if (result.due !== 1) throw new Error(`Expected 1 due screening, saw ${result.due}.`);

  await prisma.job.create({
    data: {
      type: "SCREEN_DUE",
      payload: JSON.stringify({ requestedBy: admin.id, source: "seed" }),
      status: "completed",
      attempts: 1,
      result: JSON.stringify(result),
      runAt: new Date(),
    },
  });
  await prisma.job.create({
    data: {
      type: "SCREEN_DUE",
      payload: JSON.stringify({ requestedBy: admin.id, source: "queue" }),
      status: "pending",
      runAt: new Date(),
    },
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "thirty-day-window",
        title: "What the 30-day window actually counts",
        excerpt: "A reminder is due when today and the next-due date are 30 calendar days apart or closer.",
        content: [
          "The date book does not weigh symptoms. It counts days. Staff type a screening name and a next-due date, and the desk asks one question: is today within 30 days of that date?",
          "Twelve days ahead is due. Thirty days ahead is still due. Thirty-one days ahead is later, and the row waits on the later list until the window reaches it. Ten days ago is still inside the window. Forty-five days ago is outside it.",
          "The flag reminderEnabled decides whether the SCREEN_DUE job writes a reminder row. Turning it off does not erase the date. The brass band on the ribbon is the same either way.",
          "Confirm the date with your clinic. The window is a desk habit, not a clinical instruction.",
        ].join("\n\n"),
        published: true,
        publishedAt: new Date(),
        authorId: admin.id,
      },
      {
        slug: "names-on-the-date-book",
        title: "Write the name the clinic already uses",
        excerpt: "The screening name is a label for the book. It is not a result, and it is not a place to attach a picture.",
        content: [
          "Jonah keeps a short rule at the desk: type the words the clinic put on the card. Hearing check. Vision check. Dental cleaning. The field is a name, not a finding.",
          "There is no upload for films, photos, or lab pictures. The office can store a filename and a caption for a brand file. Nothing in the app opens that file to interpret it.",
          "If the visit is finished, mark the row done. That closes an open reminder. If the clinic sets a new date, edit the next-due field and let SCREEN_DUE look again.",
        ].join("\n\n"),
        published: true,
        publishedAt: new Date(),
        authorId: admin.id,
      },
      {
        slug: "confirm-with-your-clinic",
        title: "Why every page says to confirm the date",
        excerpt: "A row in the date book is the date someone typed. The clinic is the place that confirms it.",
        content: [
          "Priya can sign in and see the dates linked to her login. She cannot change them. The page shows the name, the next-due date, and whether today sits inside 30 days.",
          "That view is a reminder to ask. It is not a statement that a visit is booked, that a result exists, or that a condition is present or absent. Due Date Clinic does not diagnose.",
          "Confirm the date with your clinic. If the card and the book disagree, the clinic card wins, and the clerk edits the row.",
        ].join("\n\n"),
        published: true,
        publishedAt: new Date(),
        authorId: admin.id,
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        quote: "I type the screening name and the next-due date. The book tells me when today sits inside 30 days.",
        author: "Jonah Ellis",
        role: "Date-book clerk",
        practice: "Harbor Ledger",
        published: true,
      },
      {
        quote: "We paused reminders by turning reminderEnabled off. The dates stayed on the page.",
        author: "Amira Rahman",
        role: "Practice lead",
        practice: "Harbor Ledger",
        published: true,
      },
      {
        quote: "My page shows the date the desk entered and tells me to confirm it with the clinic.",
        author: "Priya Shah",
        role: "Chart holder",
        practice: "Harbor Ledger",
        published: true,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Ledger",
        slug: "ledger",
        priceCents: 0,
        interval: "month",
        description: "One clerk, one date book, and the 30-day window.",
        features: "Screening name and next-due date\nSCREEN_DUE reminders\nHolder page",
        sortOrder: 1,
        highlighted: false,
        active: true,
      },
      {
        name: "Practice",
        slug: "practice",
        priceCents: 4900,
        interval: "month",
        description: "The shared desk for a single practice, including the office and CSV.",
        features: "Everything in Ledger\nRoles for staff and holders\nAudit log and CSV export\nreminderEnabled control",
        sortOrder: 2,
        highlighted: true,
        active: true,
      },
      {
        name: "Network",
        slug: "network",
        priceCents: 14900,
        interval: "month",
        description: "Several desks sharing one office, still without image reading.",
        features: "Everything in Practice\nExtra clerk logins\nJournal and pricing edits\nJob history for SCREEN_DUE",
        sortOrder: 3,
        highlighted: false,
        active: true,
      },
    ],
  });

  await prisma.mediaAsset.create({
    data: {
      filename: "date-book-mark.svg",
      mimeType: "image/svg+xml",
      sizeBytes: 320,
      url: "/brand/mark.svg",
      alt: "Navy square with a cream ring and the number 30",
      uploadedById: admin.id,
    },
  });

  await prisma.contactMessage.create({
    data: {
      name: "Ruth Pell",
      email: "ruth.pell@example.com",
      practice: "Harbor Annex",
      topic: "date-book",
      message: "Can two clerks share the Practice plan and still keep staff from editing roles? We only want names and next-due dates on the book.",
      status: "new",
    },
  });
}

main()
  .then(() => {
    console.log("Seeded Due Date Clinic: one due screening, one later screening.");
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
