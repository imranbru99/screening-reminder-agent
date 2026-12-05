import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requireDesk } from "@/lib/session";
import { markNotificationRead } from "@/server/screening-actions";

export const metadata: Metadata = { title: "Notices" };

export default async function DeskNotices({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireDesk();
  const query = await searchParams;
  const rows = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <>
      <PageHead kicker="Notices" title="What the desk was told." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <form action={markNotificationRead}>
        <input type="hidden" name="id" value="all" />
        <input type="hidden" name="returnTo" value="/desk/notifications" />
        <button className="btn" type="submit">Mark all read</button>
      </form>
      <div className="stack" style={{ marginTop: "0.8rem" }}>
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <h2>{row.title}</h2>
            <p>{row.body}</p>
            <p className="hint">{formatWhen(row.createdAt)} · {row.read ? "read" : "unread"}</p>
            {row.href ? <Link href={row.href}>Open</Link> : null}
            {!row.read ? (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="returnTo" value="/desk/notifications" />
                <button className="btn btn-ghost" type="submit">Mark read</button>
              </form>
            ) : null}
          </article>
        ))}
        {!rows.length ? <p>No notices yet. SCREEN_DUE writes one when it opens a reminder.</p> : null}
      </div>
    </>
  );
}
