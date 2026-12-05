import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <article className="wrap narrow section">
      <PageHead kicker="Accessibility" title="Navy ink on cream paper, with a keyboard path." />
      <p>The public pages, the desk, and the office are built as text and forms. A skip link jumps to the main region. Buttons and links show a brass focus ring. The theme control switches between cream paper and a deep navy night view, and the contrast stays navy against cream in both.</p>
      <p>Tables repeat what the window chart draws, so the dates are not only in a picture. The chart itself is an inline drawing with a text label, not a medical image. Motion is limited to a slight tilt on the date stamp, and that tilt is removed when the browser asks for reduced motion.</p>
      <p>If a control is missing a name or a date cannot be reached from the keyboard, write through the contact page and name the screen. We fix the book. We do not review clinical files.</p>
      <Disclaimer />
    </article>
  );
}
