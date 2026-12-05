import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScreeningDetail } from "@/components/detail";
import { Flash } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { screeningInclude } from "@/lib/screenings";
import { requireMember } from "@/lib/session";
import { reminderEnabled } from "@/lib/settings";

export const metadata: Metadata = { title: "Your screening" };

export default async function MemberScreening({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const user = await requireMember();
  const { id } = await params;
  const query = await searchParams;
  const screening = await prisma.screening.findFirst({
    where: { id, holderId: user.id },
    include: screeningInclude,
  });
  if (!screening) notFound();
  const enabled = await reminderEnabled();
  return (
    <>
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <ScreeningDetail
        screening={screening}
        enabled={enabled}
        canWrite={false}
        canDelete={false}
        canRemind={false}
        returnTo={`/me/screenings/${id}`}
      />
    </>
  );
}
