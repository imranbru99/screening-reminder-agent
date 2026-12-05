import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScreeningForm } from "@/components/forms";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { screeningInclude } from "@/lib/screenings";

export const metadata: Metadata = { title: "Edit screening" };

export default async function EditScreeningPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const [screening, users] = await Promise.all([
    prisma.screening.findUnique({ where: { id }, include: screeningInclude }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);
  if (!screening) notFound();
  return (
    <>
      <PageHead kicker="Edit" title={screening.name} lede="Change the name, the next-due date, the status, or the holder. Saving runs SCREEN_DUE." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <ScreeningForm mode="edit" users={users} screening={screening} returnTo={`/desk/screenings/${id}/edit`} />
    </>
  );
}
