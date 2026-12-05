import type { Metadata } from "next";
import { ConfirmLine, Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Desk guide" };

export default function GuidePage() {
  return (
    <article>
      <PageHead kicker="Guide" title="How a clerk uses the date book." />
      <ol className="stack">
        <li className="card">Open Screenings and choose New screening.</li>
        <li className="card">Type the screening name the clinic uses. Do not type a result. Do not attach an image. This desk cannot read one.</li>
        <li className="card">Pick the next-due date and a holder login if the person already has one. Save.</li>
        <li className="card">If today is within 30 days and reminderEnabled is on, SCREEN_DUE opens a reminder and the row says reminder due.</li>
        <li className="card">If the date is farther than 30 days ahead, it stays on Later. No reminder is written yet.</li>
        <li className="card">Tell the person the sentence on the page: confirm the date with your clinic.</li>
        <li className="card">When the visit is finished, mark the screening done. That closes an open reminder.</li>
        <li className="card">Staff cannot edit roles or delete users. Administrators do that in the office.</li>
      </ol>
      <ConfirmLine />
      <Disclaimer />
    </article>
  );
}
