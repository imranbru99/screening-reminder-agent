import type { Metadata } from "next";
import Link from "next/link";
import { BarList, Flash, PageHead, WindowChart } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { reminderEnabled } from "@/lib/settings";
import { classify } from "@/lib/window";

export const metadata: Metadata = { title: "Office" };

export default async function AdminHome({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const enabled = await reminderEnabled();
  const [screenings, reminders, jobs, users] = await Promise.all([
    prisma.screening.findMany(),
    prisma.reminder.groupBy({ by: ["state"], _count: { _all: true } }),
    prisma.job.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.user.groupBy({ by: ["roleId"], _count: { _all: true } }),
  ]);
  const roles = await prisma.role.findMany();
  const roleName = Object.fromEntries(roles.map((role) => [role.id, role.name]));
  const due = screenings.filter((row) => row.status === "scheduled" && classify(row.nextDue).inWindow);
  const later = screenings.filter((row) => row.status === "scheduled" && classify(row.nextDue).kind === "later");
  const earlier = screenings.filter((row) => row.status === "scheduled" && classify(row.nextDue).kind === "earlier");
  const done = screenings.filter((row) => row.status === "done").length;
  const count = (rows: { _count: { _all: number } }[], key: string, field: "state" | "status") =>
    rows.find((row) => (row as Record<string, unknown>)[field] === key)?._count._all || 0;
  return (
    <>
      <PageHead kicker="Office" title="Charts for the date book." lede={`reminderEnabled is ${enabled ? "on" : "off"}. Staff can read this office. They cannot edit roles or delete users.`} />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <section>
        <h2>Scheduled dates inside 30 days</h2>
        <WindowChart points={due.map((row) => ({ id: row.id, name: row.name, days: classify(row.nextDue).days, href: `/admin/screenings/${row.id}` }))} />
      </section>
      <div className="grid-2 section">
        <section className="card">
          <h2>Window</h2>
          <BarList rows={[
            { label: "Due within 30 days", value: due.length },
            { label: "Later", value: later.length },
            { label: "Outside, past", value: earlier.length },
            { label: "Marked done", value: done },
          ]} />
        </section>
        <section className="card">
          <h2>Reminders</h2>
          <BarList rows={["open", "acknowledged", "closed"].map((state) => ({ label: state, value: count(reminders, state, "state") }))} />
        </section>
        <section className="card">
          <h2>Jobs</h2>
          <BarList rows={["pending", "running", "completed", "failed"].map((status) => ({ label: status, value: count(jobs, status, "status") }))} />
        </section>
        <section className="card">
          <h2>Logins</h2>
          <BarList rows={users.map((row) => ({ label: roleName[row.roleId] || "Role", value: row._count._all }))} />
        </section>
      </div>
      <div className="cluster">
        <Link className="btn btn-primary" href="/admin/screenings">Screenings</Link>
        <Link className="btn" href="/admin/jobs">SCREEN_DUE jobs</Link>
        <Link className="btn" href="/admin/settings">reminderEnabled</Link>
      </div>
    </>
  );
}
