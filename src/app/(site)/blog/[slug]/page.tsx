import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmLine, Disclaimer, Prose } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  return { title: post?.title || "Journal" };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: { author: { select: { name: true } } },
  });
  if (!post || !post.published) notFound();
  return (
    <article className="wrap narrow section">
      <p className="kicker">{post.publishedAt ? formatDay(post.publishedAt) : "Journal"} · {post.author?.name || "Due Date Clinic"}</p>
      <h1>{post.title}</h1>
      <p className="lede">{post.excerpt}</p>
      <Prose text={post.content} />
      <ConfirmLine />
      <Disclaimer />
    </article>
  );
}
