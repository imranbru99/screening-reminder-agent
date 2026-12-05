import type { Metadata } from "next";
import { ScreeningForm } from "@/components/forms";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";

export const metadata: Metadata = { title: "New screening" };

export default async function NewScreeningPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const users = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
  return (
    <>
      <PageHead kicker="New row" title="Enter a screening name and a next-due date." lede="Use the label the clinic already uses. Do not type a result, and do not attach an image." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <ScreeningForm mode="create" users={users} returnTo="/desk/screenings/new" />
    </>
  );
}
