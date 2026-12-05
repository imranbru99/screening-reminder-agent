import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requirePermission("roles.read");
  const query = await searchParams;
  const roles = await prisma.role.findMany({ include: { permissions: true, users: true }, orderBy: { name: "asc" } });
  const canEdit = hasPerm(actor, "roles.write");
  return (
    <>
      <PageHead kicker="Roles" title="ADMIN, STAFF, and USER" lede={canEdit ? "You can edit what each role is allowed to do." : "Staff cannot edit roles. This list is read-only."} />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <div className="stack">
        {roles.map((role) => (
          <article className="card" key={role.id}>
            <h2>{role.name}</h2>
            <p>{role.description}</p>
            <p className="hint">{role.key} · {role.permissions.length} permissions · {role.users.length} logins</p>
            <Link href={`/admin/roles/${role.id}`}>{canEdit ? "Edit role" : "View role"}</Link>
          </article>
        ))}
      </div>
    </>
  );
}
