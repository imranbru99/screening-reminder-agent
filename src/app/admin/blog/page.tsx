import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";

export const metadata: Metadata = { title: "Journal office" };

export default async function AdminBlog({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <PageHead kicker="Journal" title="Entries" lede="Published entries appear on the public journal. Drafts stay here." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <Link className="btn btn-primary" href="/admin/blog/new">New entry</Link>
      <div className="stack" style={{ marginTop: "0.8rem" }}>
        {posts.map((post) => (
          <article className="card" key={post.id}>
            <h2><Link href={`/admin/blog/${post.id}`}>{post.title}</Link></h2>
            <p className="hint">{post.published ? "Published" : "Draft"} · /blog/{post.slug}</p>
          </article>
        ))}
      </div>
    </>
  );
}
