import type { Metadata } from "next";
import { ProfileForm } from "@/components/forms";
import { Flash, PageHead } from "@/components/ui";
import { one, type Query } from "@/lib/query";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Your profile" };

export default async function MemberProfile({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireMember();
  const query = await searchParams;
  return (
    <>
      <PageHead kicker="Profile" title="Your login" />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <ProfileForm user={user} />
    </>
  );
}
