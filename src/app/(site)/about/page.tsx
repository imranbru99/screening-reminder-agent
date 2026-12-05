import type { Metadata } from "next";
import { ConfirmLine, Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="About"
        title="A date book, not a reading room."
        lede="Due Date Clinic started on Harbor Ledger when the front desk kept next screening dates on scraps that did not agree with each other."
      />
      <p>
        Amira Rahman wanted one place where a clerk could type the name the clinic already uses and the next date that name is due.
        Jonah Ellis built the habit: open the book, enter the row, and look again when today sits inside 30 days of that date.
      </p>
      <p>
        The book never grew a place for films, photos, or lab pictures. A name and a date are the whole record.
        If a result exists, it stays with the clinic that produced it. This site does not diagnose cancer or any other condition.
      </p>
      <p>
        Chart holders can sign in and see the dates linked to their login. They cannot change the date.
        Staff keep the book. Administrators keep roles, deletions, and the audit trail.
      </p>
      <ConfirmLine />
      <Disclaimer />
    </article>
  );
}
