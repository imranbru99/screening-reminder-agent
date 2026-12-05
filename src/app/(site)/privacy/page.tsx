import type { Metadata } from "next";
import { ConfirmLine, Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="wrap narrow section">
      <PageHead kicker="Privacy" title="What the date book stores." />
      <p>A login stores a name, email, optional phone, role, and a hashed password. The password is checked with bcrypt and the session is an httpOnly cookie signed with jose. The cookie is not readable from page scripts.</p>
      <p>A screening stores a name, a next-due date, a status of scheduled or done, optional notes, the holder login, and who entered the row. Reminders store the same date plus a state: open, acknowledged, or closed.</p>
      <p>The public site shows journal posts, plans, and testimonials. It does not list screening names. Chart holders see only rows linked to their login. Staff see the desk. Audit rows record who changed a login, a role, a setting, or a screening.</p>
      <p>Contact messages store the name, email, practice, topic, and the text you send. They are visible in the office to people who can edit site content.</p>
      <ConfirmLine />
      <Disclaimer />
    </article>
  );
}
