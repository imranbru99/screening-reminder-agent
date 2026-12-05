import type { Metadata } from "next";
import { ConfirmLine, Disclaimer, PageHead, WindowRibbon } from "@/components/ui";
import { addDays } from "@/lib/window";

export const metadata: Metadata = { title: "30-day window" };

export default function WindowPage() {
  const today = new Date();
  const near = addDays(today, 12);
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="The window"
        title="A reminder is due when today is within 30 days of the next-due date."
        lede="Count the calendar days between today and the date on the row. If that count is 30 or fewer, in either direction, the reminder is due."
      />
      <WindowRibbon nextDue={near} />
      <p>The brass band on the ribbon covers the 30 days before today and the 30 days after today. The dot on this page sits 12 days ahead, the same offset as the seeded hearing check.</p>
      <ul>
        <li>A date 12 days from today is due.</li>
        <li>A date 30 days from today is still due.</li>
        <li>A date 31 days from today is later.</li>
        <li>A date 10 days ago is still due.</li>
        <li>A date 45 days ago sits outside the window.</li>
        <li>A row marked done does not keep an open reminder, even if the date is close.</li>
      </ul>
      <p>reminderEnabled decides whether SCREEN_DUE writes the reminder row. It does not change the arithmetic. The desk still shows which dates fall inside the band.</p>
      <ConfirmLine />
      <Disclaimer />
    </article>
  );
}
