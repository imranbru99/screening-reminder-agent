import type { Metadata } from "next";
import { ConfirmLine, Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="wrap narrow section">
      <PageHead kicker="Terms" title="Use the date book as a date book." />
      <p>Due Date Clinic is a desk tool for screening names and next-due dates. You may use a seeded demo login to try the desk, the holder page, and the office. Do not put real patient information into this demo database.</p>
      <p>Staff who receive a login may enter and edit rows. They may not edit roles or delete users. Administrators may. Trying to bypass that split by posting a hidden form still fails, because the server checks the permission.</p>
      <p>You agree that a date on this site is not an appointment confirmation until the clinic says so. You agree not to upload images for interpretation. The product has no image-reading feature to offer.</p>
      <p>Plans listed on the pricing page describe the demo offer. They are not a bill until a practice signs a separate agreement.</p>
      <ConfirmLine />
      <Disclaimer />
    </article>
  );
}
