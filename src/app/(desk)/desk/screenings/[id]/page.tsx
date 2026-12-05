import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScreeningDetail } from "@/components/detail";
import { Flash } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { screeningInclude } from "@/lib/screenings";
import { requireDesk } from "@/lib/session";
import { reminderEnabled } from "@/lib/settings";

export const metadata: Metadata = { title: "Screening" };

export default async function ScreeningPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const user = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const screening = await prisma.screening.findUnique({ where: { id }, include: screeningInclude });
  if (!screening) notFound();
  const enabled = await reminderEnabled();
  return (
    <>
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <ScreeningDetail
        screening={screening}
        enabled={enabled}
        canWrite={hasPerm(user, "screenings.write")}
        canDelete={hasPerm(user, "screenings.delete")}
        canRemind={hasPerm(user, "reminders.write")}
        returnTo={`/desk/screenings/${id}`}
      />
    </>
  );
}
