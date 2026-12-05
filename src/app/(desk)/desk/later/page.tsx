import type { Metadata } from "next";
import { PageHead, ScreeningTable } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { screeningInclude } from "@/lib/screenings";
import { classify } from "@/lib/window";

export const metadata: Metadata = { title: "Later" };

export default async function LaterPage() {
  const rows = await prisma.screening.findMany({ include: screeningInclude, orderBy: { nextDue: "asc" } });
  const later = rows.filter((row) => row.status === "scheduled" && classify(row.nextDue).kind === "later");
  return (
    <>
      <PageHead
        kicker="Later"
        title="Dates more than 30 days ahead."
        lede="These scheduled rows are outside the window, so a reminder is not due yet. They move onto the due list when today comes within 30 days."
      />
      <ScreeningTable rows={later} hrefBase="/desk/screenings" />
    </>
  );
}
