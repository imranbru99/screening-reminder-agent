import type { Metadata } from "next";
import { ConfirmLine, Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "FAQ" };

const QUESTIONS = [
  ["Does Due Date Clinic diagnose anything?", "No. It stores a screening name and a next-due date. It does not diagnose cancer or any other condition."],
  ["Does it read images?", "No. There is no film, photo, or lab-picture viewer. Media notes in the office are filenames and captions, and the app does not analyze them."],
  ["When is a reminder due?", "When today is within 30 days of the next-due date on a scheduled row. A date 12 days ahead is due. A date 75 days ahead is later."],
  ["What does reminderEnabled do?", "It is the flag SCREEN_DUE checks. Off means the job finishes without writing reminder rows. The dates remain visible."],
  ["Who can edit roles?", "Administrators. Staff can open the role list and read it. Saving a role is refused for staff."],
  ["Who can delete users?", "Administrators. The delete control is hidden from staff, and the server refuses the action if a staff login tries it."],
  ["What does done mean?", "The visit on that date is finished for the book. Open reminders for that date close. It is not a result."],
  ["What should a chart holder do with a date?", "Read it, then confirm the date with your clinic. Holders cannot edit the row."],
];

export default function FaqPage() {
  return (
    <article className="wrap narrow section">
      <PageHead kicker="FAQ" title="Questions the desk actually gets." />
      {QUESTIONS.map(([question, answer]) => (
        <section className="card" key={question} style={{ marginBottom: "0.8rem" }}>
          <h2>{question}</h2>
          <p>{answer}</p>
        </section>
      ))}
      <ConfirmLine />
      <Disclaimer />
    </article>
  );
}
