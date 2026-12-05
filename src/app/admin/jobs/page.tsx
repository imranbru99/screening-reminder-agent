import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { enqueueScreenDue, runQueuedJobs } from "@/server/screening-actions";

export const metadata: Metadata = { title: "Jobs" };

export default async function JobsPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("jobs.run");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <>
      <PageHead kicker="Jobs" title="SCREEN_DUE" lede="The only handler on this queue compares today with each next-due date. It writes a reminder when the date is within 30 days and reminderEnabled is on." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <div className="cluster">
        <form action={enqueueScreenDue}><button className="btn" type="submit">Enqueue SCREEN_DUE</button></form>
        <form action={runQueuedJobs}><button className="btn btn-primary" type="submit">Run pending jobs</button></form>
      </div>
      <div className="table-wrap card" style={{ marginTop: "0.8rem" }}>
        <table>
          <thead><tr><th>Type</th><th>Status</th><th>Attempts</th><th>When</th><th>Error</th></tr></thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td><Link href={`/admin/jobs/${job.id}`}>{job.type}</Link></td>
                <td>{job.status}</td>
                <td>{job.attempts}/{job.maxAttempts}</td>
                <td>{formatWhen(job.createdAt)}</td>
                <td>{job.lastError}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
