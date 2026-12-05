import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";
import { SUPPORT_LINES } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Sit Timer does not diagnose anxiety. A note that needs emergency care is not stored.",
};

export default function DisclaimerPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Disclaimer"
        title="A record, not a clinic"
        lede="The worry marks are numbers you type. The change is subtraction."
      />
      <Prose>
        <p>
          Sit Timer does not diagnose anxiety, rank a sit as healthy or unhealthy, or tell you what to do with the
          change. A negative number means the after mark is lower than the before mark. That is the whole meaning inside
          this product.
        </p>
        <p>
          If a note contains kill myself, suicide, want to die, or end my life, the desk does not store the note. The
          screen shows only these lines and nothing further:
        </p>
        {SUPPORT_LINES.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </Prose>
    </main>
  );
}
