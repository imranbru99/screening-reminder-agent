import type { Metadata } from "next";
import { ConfirmLine, Disclaimer, PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { addDays } from "@/lib/window";

export const metadata: Metadata = { title: "Examples" };

export default function ExamplesPage() {
  const today = new Date();
  const due = addDays(today, 12);
  const later = addDays(today, 75);
  const past = addDays(today, -10);
  return (
    <article className="wrap section">
      <PageHead
        kicker="Examples"
        title="Three dates, counted from today."
        lede="These rows are illustrations. The live book behind the desk uses the same counting rule. Names here are labels, not findings."
      />
      <div className="grid-3">
        <article className="card">
          <p className="kicker">Due</p>
          <h2>Hearing check</h2>
          <p>{formatDay(due)}</p>
          <p>Twelve days ahead. Today is within 30 days, so a reminder is due while the row stays scheduled.</p>
        </article>
        <article className="card">
          <p className="kicker">Later</p>
          <h2>Vision check</h2>
          <p>{formatDay(later)}</p>
          <p>Seventy-five days ahead. The date waits on the later list. SCREEN_DUE does not open a reminder yet.</p>
        </article>
        <article className="card">
          <p className="kicker">Still due</p>
          <h2>Dental cleaning</h2>
          <p>{formatDay(past)}</p>
          <p>Ten days ago. The date is still within 30 days, so the reminder remains due until someone marks the row done or moves the date.</p>
        </article>
      </div>
      <ConfirmLine />
      <Disclaimer />
    </article>
  );
}
