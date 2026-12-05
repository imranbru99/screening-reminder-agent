import type { Metadata } from "next";
import Link from "next/link";
import { Disclaimer, PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    include: { author: { select: { name: true } } },
  });
  return (
    <article className="wrap narrow section">
      <PageHead kicker="Journal" title="Notes from the date book." lede="Short pieces about the 30-day window, the name field, and why every page asks you to confirm the date with your clinic." />
      <div className="stack">
        {posts.map((post) => (
          <article className="card" key={post.id}>
            <p className="kicker">{post.publishedAt ? formatDay(post.publishedAt) : "Draft"}</p>
            <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
            <p>{post.excerpt}</p>
            <p className="hint">{post.author?.name || "Due Date Clinic"}</p>
          </article>
        ))}
      </div>
      <Disclaimer />
    </article>
  );
}
