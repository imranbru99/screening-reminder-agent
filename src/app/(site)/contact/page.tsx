import type { Metadata } from "next";
import { ContactForm } from "@/components/forms";
import { Disclaimer, Flash, PageHead } from "@/components/ui";
import { one, type Query } from "@/lib/query";
import { clinicProfile } from "@/lib/settings";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const clinic = await clinicProfile();
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="Contact"
        title="Write about the date book."
        lede="We reply to questions about screen names, the 30-day window, and plans. We do not answer clinical questions, and we do not read images."
      />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <p>{clinic.name} · {clinic.address} · {clinic.phone}</p>
      <p className="hint">{clinic.hours}</p>
      <ContactForm />
      <Disclaimer />
    </article>
  );
}
