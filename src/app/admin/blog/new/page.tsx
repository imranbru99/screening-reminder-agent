import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/ui";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { saveBlog } from "@/server/content-actions";

export const metadata: Metadata = { title: "New journal entry" };

export default async function NewBlog({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  return (
    <>
      <PageHead kicker="Journal" title="New entry" lede="Write about the date book. Do not invent a diagnosis or describe an image reading." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <form className="card stack" action={saveBlog}>
        <label>Title<input name="title" required minLength={4} maxLength={140} /></label>
        <label>Slug<input name="slug" placeholder="Leave blank to build one from the title" /></label>
        <label>Excerpt<textarea name="excerpt" required minLength={12} maxLength={280} /></label>
        <label>Body<textarea name="content" required minLength={40} maxLength={8000} style={{ minHeight: "16rem" }} /></label>
        <label className="check"><input type="checkbox" name="published" /> Published</label>
        <button className="btn btn-primary" type="submit">Save entry</button>
      </form>
    </>
  );
}
