import type { Metadata } from "next";
import { SUPPORT_LINES } from "@/lib/copy";

export const metadata: Metadata = {
  title: { absolute: "You matter" },
  robots: { index: false, follow: false },
};

export default function MatterPage() {
  return (
    <main id="main" className="held-screen">
      {SUPPORT_LINES.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </main>
  );
}
