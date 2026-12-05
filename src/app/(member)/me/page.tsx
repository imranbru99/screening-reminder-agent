import type { Metadata } from "next";
import { ConfirmLine, Disclaimer, Flash, PageHead, ScreeningTable } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { screeningInclude } from "@/lib/screenings";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Your dates" };

export default async function MemberHome({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireMember();
  const query = await searchParams;
  const rows = await prisma.screening.findMany({
    where: { holderId: user.id },
    include: screeningInclude,
    orderBy: { nextDue: "asc" },
  });
  return (
    <>
      <PageHead
        kicker="Your dates"
        title={`Hello, ${user.name.split(" ")[0]}.`}
        lede="These are the screening names and next-due dates the desk linked to this login. You can read them. The desk changes them."
      />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <ScreeningTable rows={rows} hrefBase="/me/screenings" />
      {!rows.length ? <p>When the desk links a screening to this login, the next-due date appears here.</p> : null}
      <ConfirmLine />
      <Disclaimer />
    </>
  );
}
