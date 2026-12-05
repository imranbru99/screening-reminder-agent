import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";
import { FEATURES } from "@/lib/constants";

export const metadata: Metadata = { title: "Features" };

export default function FeaturesPage() {
  return (
    <article className="wrap section">
      <PageHead
        kicker="Features"
        title="Everything the date book is willing to hold."
        lede="Each feature stays inside names, dates, reminders, and the office around them."
      />
      <div className="grid-2">
        {FEATURES.map((feature) => (
          <article className="card" key={feature.title}>
            <h2>{feature.title}</h2>
            <p>{feature.body}</p>
          </article>
        ))}
        <article className="card">
          <h2>SCREEN_DUE</h2>
          <p>The job walks scheduled rows. When today is within 30 days of the next-due date and reminderEnabled is on, it opens a reminder and leaves a notice.</p>
        </article>
        <article className="card">
          <h2>CSV for the book</h2>
          <p>Staff with export permission can download the screening name, next-due date, window, status, and holder. The file is a ledger, not an image set.</p>
        </article>
      </div>
      <Disclaimer />
    </article>
  );
}
