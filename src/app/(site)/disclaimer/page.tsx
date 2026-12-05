import type { Metadata } from "next";
import { ConfirmLine, Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="Disclaimer"
        title="Names and dates only."
        lede="Read this before you treat a row on the date book as a clinical instruction."
      />
      <Disclaimer />
      <p>The screening name is a label typed by staff. It is not a finding, a stage, a risk score, or a reading of a picture. The next-due date is the date the desk was given. A reminder means today is within 30 days of that date. It does not mean a condition is present, absent, better, or worse.</p>
      <p>Due Date Clinic does not diagnose cancer. It does not diagnose any other condition. It does not review symptoms, labs, or images. If a date looks wrong, the next step is a conversation at the clinic, not a guess from this page.</p>
      <ConfirmLine />
    </article>
  );
}
