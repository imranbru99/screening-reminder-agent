import type { Metadata } from "next";
import { Flash, PageHead, ScreeningTable } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { screeningInclude } from "@/lib/screenings";

export const metadata: Metadata = { title: "Office screenings" };

export default async function AdminScreenings({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const rows = await prisma.screening.findMany({ include: screeningInclude, orderBy: { nextDue: "asc" } });
  return (
    <>
      <PageHead kicker="Office" title="Every screening" lede="The same book the desk edits. Removing a row is allowed for people who can delete screenings." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <ScreeningTable rows={rows} hrefBase="/admin/screenings" />
    </>
  );
}
