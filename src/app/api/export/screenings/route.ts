import { NextResponse } from "next/server";
import { hasPerm } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { screeningInclude } from "@/lib/screenings";
import { getCurrentUser } from "@/lib/session";
import { classify, windowLabel } from "@/lib/window";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !hasPerm(user, "csv.export")) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const rows = await prisma.screening.findMany({ include: screeningInclude, orderBy: { nextDue: "asc" } });
  const csv = toCsv(
    ["name", "nextDue", "status", "window", "daysFromToday", "holder", "enteredBy", "notes"],
    rows.map((row) => {
      const view = classify(row.nextDue);
      return [
        row.name,
        formatDay(row.nextDue),
        row.status,
        windowLabel(view.kind, view.days),
        view.days,
        row.holder?.name || "",
        row.enteredBy?.name || "",
        row.notes,
      ];
    }),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"screenings.csv\"",
    },
  });
}
