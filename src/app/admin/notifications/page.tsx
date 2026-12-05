import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "All notices" };

export default async function AdminNotices() {
  await requireAdmin();
  const rows = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <>
      <PageHead kicker="Notices" title="Every notice on the book." lede="SCREEN_DUE writes these when it opens a reminder. Personal pages mark a person's own notices read." />
      <div className="stack">
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <h2>{row.title}</h2>
            <p>{row.body}</p>
            <p className="hint">{row.user.name} · {row.user.email} · {formatWhen(row.createdAt)} · {row.read ? "read" : "unread"}</p>
            {row.href ? <Link href={row.href}>Open</Link> : null}
          </article>
        ))}
        {!rows.length ? <p>No notices yet.</p> : null}
      </div>
    </>
  );
}
