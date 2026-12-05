import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash, PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { updateRole } from "@/server/admin-actions";

export const metadata: Metadata = { title: "Role" };

export default async function RoleDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requirePermission("roles.read");
  const { id } = await params;
  const query = await searchParams;
  const [role, permissions] = await Promise.all([
    prisma.role.findUnique({ where: { id }, include: { permissions: true } }),
    prisma.permission.findMany({ orderBy: { key: "asc" } }),
  ]);
  if (!role) notFound();
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  const writable = hasPerm(actor, "roles.write");
  return (
    <>
      <PageHead kicker={role.key} title={role.name} lede={writable ? role.description : "Staff cannot edit roles."} />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <form className="card stack" action={updateRole}>
        <input type="hidden" name="id" value={role.id} />
        <label>Name<input name="name" defaultValue={role.name} disabled={!writable} required /></label>
        <label>Description<textarea name="description" defaultValue={role.description} disabled={!writable} required /></label>
        <fieldset className="stack">
          <legend>Permissions</legend>
          {permissions.map((permission) => (
            <label className="check" key={permission.id}>
              <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={selected.has(permission.id)} disabled={!writable} />
              <span><strong>{permission.key}</strong> — {permission.description}</span>
            </label>
          ))}
        </fieldset>
        {writable ? <button className="btn btn-primary" type="submit">Save role</button> : <p>Staff cannot edit roles.</p>}
      </form>
    </>
  );
}
