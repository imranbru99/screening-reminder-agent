import Link from "next/link";
import { ConfirmLine } from "@/components/ui";

export default function NotFound() {
  return (
    <main id="main" className="narrow section">
      <p className="kicker">Missing page</p>
      <h1>That page is not in the date book.</h1>
      <p>The address does not match a public page, the desk, or the office.</p>
      <ConfirmLine />
      <Link className="btn btn-primary" href="/">Back to the start</Link>
    </main>
  );
}
