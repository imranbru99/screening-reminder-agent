import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";

export const metadata: Metadata = { title: "People" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <>
      <PageHead kicker="People" title="Logins" lede="Staff can edit logins they are allowed to touch. Staff cannot delete users." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {hasPerm(actor, "users.write") ? <Link className="btn btn-primary" href="/admin/users/new">New login</Link> : null}
      <div className="table-wrap card" style={{ marginTop: "0.8rem" }}>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th></tr></thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td><Link href={`/admin/users/${user.id}`}>{user.name}</Link></td>
                <td>{user.email}</td>
                <td>{user.role.key}</td>
                <td>{user.active ? "yes" : "no"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
