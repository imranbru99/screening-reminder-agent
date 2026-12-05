import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";

export const metadata: Metadata = { title: "Messages" };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, include: { assignee: true } });
  return (
    <>
      <PageHead kicker="Messages" title="Contact inbox" lede="People write about the date book. These threads are not clinical questions." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <div className="stack">
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <h2><Link href={`/admin/contacts/${row.id}`}>{row.name}</Link></h2>
            <p>{row.topic} · {row.status} · {formatWhen(row.createdAt)}</p>
            <p className="hint">{row.email}{row.assignee ? ` · ${row.assignee.name}` : ""}</p>
          </article>
        ))}
        {!rows.length ? <p>No messages yet.</p> : null}
      </div>
    </>
  );
}
