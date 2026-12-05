import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmLine, Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "How it works" };

const STEPS = [
  {
    title: "Staff enter two facts",
    body: "On the desk, choose New screening. Type the screening name and pick the next-due date. Status starts as scheduled.",
  },
  {
    title: "The window does the comparing",
    body: "A reminder is due when today is within 30 days of that date. Thirty-one days or more ahead is later. The comparison counts calendar days, not hours.",
  },
  {
    title: "SCREEN_DUE writes the reminder",
    body: "If reminderEnabled is on, the job opens one reminder for that date and notifies the desk. If the flag is off, the date still shows and no reminder row is written.",
  },
  {
    title: "You confirm it with the clinic",
    body: "The page repeats one instruction: confirm the date with your clinic. Mark the row done when the visit is finished so the open reminder closes.",
  },
];

export default function HowPage() {
  return (
    <article className="wrap section">
      <PageHead kicker="How it works" title="Four moves, then the date is on the book." lede="No image is uploaded. No result is interpreted. The clerk writes a name and a date." />
      <ol className="grid-2">
        {STEPS.map((step, index) => (
          <li className="card" key={step.title}>
            <p className="kicker">Step {index + 1}</p>
            <h2>{step.title}</h2>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
      <ConfirmLine />
      <p><Link href="/window">Read the 30-day rule in full</Link></p>
      <Disclaimer />
    </article>
  );
}
