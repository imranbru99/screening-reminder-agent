import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ScreeningDetail } from "@/components/detail";
import { Flash } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { screeningInclude } from "@/lib/screenings";
import { requireAdmin } from "@/lib/session";
import { reminderEnabled } from "@/lib/settings";

export const metadata: Metadata = { title: "Office screening" };

export default async function AdminScreening({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const user = await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  const [screening, audits, enabled] = await Promise.all([
    prisma.screening.findUnique({ where: { id }, include: screeningInclude }),
    prisma.auditLog.findMany({ where: { entityType: "Screening", entityId: id }, orderBy: { createdAt: "desc" }, take: 8, include: { user: true } }),
    reminderEnabled(),
  ]);
  if (!screening) notFound();
  return (
    <>
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <ScreeningDetail
        screening={screening}
        enabled={enabled}
        canWrite={hasPerm(user, "screenings.write")}
        canDelete={hasPerm(user, "screenings.delete")}
        canRemind={hasPerm(user, "reminders.write")}
        returnTo={`/admin/screenings/${id}`}
      />
      <p><Link href={`/desk/screenings/${id}/edit`}>Edit on the desk form</Link></p>
      <section className="card">
        <h2>Recent audit</h2>
        <ul>
          {audits.map((row) => (
            <li key={row.id}>{formatWhen(row.createdAt)} · {row.action} · {row.user?.name || "System"}</li>
          ))}
          {!audits.length ? <li>No audit rows for this screening yet.</li> : null}
        </ul>
      </section>
    </>
  );
}
