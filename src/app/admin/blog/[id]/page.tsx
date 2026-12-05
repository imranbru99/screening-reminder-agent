import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { deleteBlog, saveBlog } from "@/server/content-actions";

export const metadata: Metadata = { title: "Edit journal entry" };

export default async function EditBlog({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  await requirePermission("content.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <PageHead kicker={post.published ? "Published" : "Draft"} title={post.title} />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <form className="card stack" action={saveBlog}>
        <input type="hidden" name="id" value={post.id} />
        <label>Title<input name="title" required defaultValue={post.title} /></label>
        <label>Slug<input name="slug" required defaultValue={post.slug} /></label>
        <label>Excerpt<textarea name="excerpt" required defaultValue={post.excerpt} /></label>
        <label>Body<textarea name="content" required defaultValue={post.content} style={{ minHeight: "16rem" }} /></label>
        <label className="check"><input type="checkbox" name="published" defaultChecked={post.published} /> Published</label>
        <button className="btn btn-primary" type="submit">Save entry</button>
      </form>
      <form action={deleteBlog} style={{ marginTop: "1rem" }}>
        <input type="hidden" name="id" value={post.id} />
        <button className="btn btn-danger" type="submit">Delete entry</button>
      </form>
    </>
  );
}
