import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { deleteTestimonial, saveTestimonial } from "@/server/content-actions";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <>
      <PageHead kicker="Quotes" title="Testimonials" lede="These lines are about the date book. They are not clinical outcomes." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {rows.map((row) => (
        <form className="card stack" action={saveTestimonial} key={row.id} style={{ marginBottom: "0.8rem" }}>
          <input type="hidden" name="id" value={row.id} />
          <label>Quote<textarea name="quote" required defaultValue={row.quote} /></label>
          <label>Author<input name="author" required defaultValue={row.author} /></label>
          <label>Role<input name="role" required defaultValue={row.role} /></label>
          <label>Practice<input name="practice" required defaultValue={row.practice} /></label>
          <label className="check"><input type="checkbox" name="published" defaultChecked={row.published} /> Published</label>
          <button className="btn btn-primary" type="submit">Save quote</button>
        </form>
      ))}
      {rows.map((row) => (
        <form key={`del-${row.id}`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={row.id} />
          <button className="btn btn-danger" type="submit">Remove {row.author}</button>
        </form>
      ))}
      <h2>New quote</h2>
      <form className="card stack" action={saveTestimonial}>
        <label>Quote<textarea name="quote" required minLength={12} /></label>
        <label>Author<input name="author" required /></label>
        <label>Role<input name="role" required /></label>
        <label>Practice<input name="practice" required /></label>
        <label className="check"><input type="checkbox" name="published" defaultChecked /> Published</label>
        <button className="btn btn-primary" type="submit">Add quote</button>
      </form>
    </>
  );
}
