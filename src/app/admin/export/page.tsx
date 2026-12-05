import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";
import { requirePermission } from "@/lib/session";

export const metadata: Metadata = { title: "Office export" };

export default async function AdminExport() {
  await requirePermission("csv.export");
  return (
    <>
      <PageHead kicker="CSV" title="Screening export" lede="Same columns as the desk download: name, next due, status, window, days from today, holder, entered by, and notes." />
      <a className="btn btn-primary" href="/api/export/screenings">Download screenings.csv</a>
      <Disclaimer />
    </>
  );
}
