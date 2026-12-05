"use client";

import { CONFIRM } from "@/lib/constants";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ background: "#f7f1e6", color: "#0b1f3a", fontFamily: "Georgia, serif", padding: "2.5rem", margin: 0 }}>
        <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#8d6933" }}>Due Date Clinic</p>
        <h1>The date book needs a moment.</h1>
        <p>{CONFIRM}</p>
        <p>This screen does not diagnose and it does not read images.</p>
        {error.digest ? <p>Reference {error.digest}</p> : null}
        <button type="button" onClick={() => reset()} style={{ marginTop: "1rem", padding: "0.6rem 1rem" }}>Try again</button>
      </body>
    </html>
  );
}
