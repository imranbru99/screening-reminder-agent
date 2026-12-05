import type { Metadata } from "next";
import { ProfileForm } from "@/components/forms";
import { Flash, PageHead } from "@/components/ui";
import { one, type Query } from "@/lib/query";
import { requireDesk } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

export default async function DeskProfile({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireDesk();
  const query = await searchParams;
  return (
    <>
      <PageHead kicker={user.role.name} title="Your profile" lede="The theme choice is stored on the login. The header button also remembers it in this browser." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <ProfileForm user={user} />
    </>
  );
}
