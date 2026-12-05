import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UserForm } from "@/components/forms";
import { Flash, PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { deleteUser } from "@/server/admin-actions";

export const metadata: Metadata = { title: "Login" };

export default async function UserDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const visible = actor.role.key === "ADMIN" ? roles : roles.filter((role) => role.key !== "ADMIN");
  const writable = hasPerm(actor, "users.write") && (actor.role.key === "ADMIN" || user.role.key !== "ADMIN");
  return (
    <>
      <PageHead kicker={user.role.name} title={user.name} lede={user.email} />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {writable ? <UserForm mode="edit" roles={visible} user={user} /> : <p>This administrator login is read-only for staff.</p>}
      {hasPerm(actor, "users.delete") ? (
        <form className="card stack" action={deleteUser} style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={user.id} />
          <p>Deleting removes the login. Screenings they held stay on the book, unassigned.</p>
          <label className="check"><input type="checkbox" name="confirm" /> I understand this login will be removed.</label>
          <button className="btn btn-danger" type="submit">Delete user</button>
        </form>
      ) : (
        <p className="note">Staff cannot delete users.</p>
      )}
    </>
  );
}
