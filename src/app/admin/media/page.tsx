import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";
import { deleteMedia, saveMedia } from "@/server/content-actions";

export const metadata: Metadata = { title: "Media notes" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, include: { uploadedBy: true } });
  return (
    <>
      <PageHead
        kicker="Media notes"
        title="Filenames, not readings."
        lede="Store a path, a mime type, and a caption for a brand file or a clinic document. This office does not open, scan, or interpret images."
      />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {assets.map((asset) => (
        <form className="card stack" key={asset.id} action={saveMedia} style={{ marginBottom: "0.8rem" }}>
          <input type="hidden" name="id" value={asset.id} />
          <label>Filename<input name="filename" required defaultValue={asset.filename} /></label>
          <label>MIME type<input name="mimeType" required defaultValue={asset.mimeType} /></label>
          <label>URL<input name="url" required defaultValue={asset.url} /></label>
          <label>Alt text<input name="alt" defaultValue={asset.alt} /></label>
          <label>Size in bytes<input name="sizeBytes" type="number" min={0} defaultValue={asset.sizeBytes} /></label>
          <p className="hint">{asset.uploadedBy?.name || "No uploader recorded"}</p>
          <button className="btn btn-primary" type="submit">Save note</button>
        </form>
      ))}
      <div className="cluster">
        {assets.map((asset) => (
          <form key={`del-${asset.id}`} action={deleteMedia}>
            <input type="hidden" name="id" value={asset.id} />
            <button className="btn btn-danger" type="submit">Remove {asset.filename}</button>
          </form>
        ))}
      </div>
      <h2>New note</h2>
      <form className="card stack" action={saveMedia}>
        <label>Filename<input name="filename" required placeholder="date-book-mark.svg" /></label>
        <label>MIME type<input name="mimeType" required placeholder="image/svg+xml" /></label>
        <label>URL<input name="url" required placeholder="/brand/mark.svg" /></label>
        <label>Alt text<input name="alt" /></label>
        <label>Size in bytes<input name="sizeBytes" type="number" min={0} defaultValue={0} /></label>
        <button className="btn btn-primary" type="submit">Add note</button>
      </form>
    </>
  );
}
