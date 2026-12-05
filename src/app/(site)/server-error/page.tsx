import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmLine, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Server error" };

export default function ServerErrorPage() {
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="Server error"
        title="The date book hit a server problem."
        lede="This page is the calm explanation that sits beside the error boundary when the server cannot finish a view."
      />
      <p>Try the page again from the desk or the office. If the problem stays, the audit log in the office may show the last successful change. Dates already saved remain on the book.</p>
      <p>Nothing on this page is a diagnosis, and no image was read while the error was shown.</p>
      <ConfirmLine />
      <div className="cluster">
        <Link className="btn btn-primary" href="/">Home</Link>
        <Link className="btn" href="/contact">Contact the desk</Link>
      </div>
    </article>
  );
}
