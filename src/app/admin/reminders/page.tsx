import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { formatDay, formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Office reminders" };

export default async function AdminReminders() {
  const rows = await prisma.reminder.findMany({
    include: { screening: { include: { holder: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <PageHead kicker="Office" title="Reminder ledger" lede="Open means SCREEN_DUE wrote it and nobody has closed it. Acknowledged means the desk saw it. Closed means the date left the window or the row was marked done." />
      <div className="table-wrap card">
        <table>
          <thead>
            <tr><th>Screening</th><th>Due</th><th>State</th><th>Holder</th><th>Written</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td><Link href={`/desk/reminders/${row.id}`}>{row.screening.name}</Link></td>
                <td>{formatDay(row.dueOn)}</td>
                <td>{row.state}</td>
                <td>{row.screening.holder?.name || "Unassigned"}</td>
                <td>{formatWhen(row.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
