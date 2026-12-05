import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Export" };

export default function DeskExportPage() {
  return (
    <>
      <PageHead
        kicker="CSV"
        title="Download the screening book."
        lede="The file lists name, next due date, status, window, days from today, holder, who entered the row, and notes."
      />
      <p>The download is available to logins with csv.export. Chart holders are turned away from this route.</p>
      <a className="btn btn-primary" href="/api/export/screenings">Download screenings.csv</a>
      <Disclaimer />
    </>
  );
}
