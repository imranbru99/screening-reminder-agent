import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

export const metadata: Metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requirePermission("roles.read");
  const permissions = await prisma.permission.findMany({
    orderBy: { key: "asc" },
    include: { roles: { include: { role: true } } },
  });
  return (
    <>
      <PageHead kicker="Permissions" title="What each key allows" lede="Editing happens on the role page. Staff can read this matrix and cannot save role changes." />
      <div className="table-wrap card">
        <table>
          <thead><tr><th>Key</th><th>Meaning</th><th>Roles</th></tr></thead>
          <tbody>
            {permissions.map((permission) => (
              <tr key={permission.id}>
                <td>{permission.key}</td>
                <td>{permission.description}</td>
                <td>{permission.roles.map((row) => row.role.key).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
