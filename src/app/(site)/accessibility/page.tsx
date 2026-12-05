import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Skip links, labeled fields, a text alternative for the round clock, and a light or dark desk.",
};

export default function AccessibilityPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Accessibility" title="The desk can be read as text" lede="The clock is a picture with a written alternative. The numbers are also in the table." />
      <Prose>
        <p>
          Public, desk, and office pages start with a skip link. Form fields have visible labels. Buttons say what they
          do, including Process due jobs and Queue SIT_CHANGE.
        </p>
        <p>
          The round clock has an accessible name that states minutes sat and minutes planned. The same counts are written
          beside the face, so the picture is not the only source.
        </p>
        <p>
          Light desk and Dark desk change the laminate and the ink. Focus outlines use the brass of the clock hand.
          Nothing on the page moves on its own. A sit card can be printed without the navigation.
        </p>
      </Prose>
    </main>
  );
}
