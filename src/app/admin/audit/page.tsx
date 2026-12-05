import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";

export const metadata: Metadata = { title: "Audit" };

export default async function AuditPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("audit.read");
  const query = await searchParams;
  const q = one(query.q).toLowerCase();
  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { user: { select: { name: true, email: true } } },
  });
  const filtered = rows.filter((row) => !q || row.action.toLowerCase().includes(q) || row.entityType.toLowerCase().includes(q));
  return (
    <>
      <PageHead kicker="Audit" title="Who changed the book." lede="Audit rows are append-only. They record logins, screening edits, role saves, settings, and SCREEN_DUE." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <form className="cluster" method="get">
        <label>Filter<input name="q" defaultValue={one(query.q)} placeholder="action or entity" /></label>
        <button className="btn" type="submit">Filter</button>
      </form>
      <div className="table-wrap card">
        <table>
          <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Entity</th><th>Meta</th></tr></thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id}>
                <td>{formatWhen(row.createdAt)}</td>
                <td>{row.user?.name || "System"}</td>
                <td>{row.action}</td>
                <td>{row.entityType} {row.entityId}</td>
                <td>{row.meta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
