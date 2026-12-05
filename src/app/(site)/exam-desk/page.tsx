import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "The exam-gray desk",
  description: "Sit Timer uses an exam-gray laminate desk, paper cards, and a dark or light theme.",
};

export default function DeskPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Desk"
        title="Exam gray, paper cards, a thin metal edge"
        lede="The desk is the color of a hall table: cool gray, a pale paper card, and a dark rim like the edge of a clock."
      />
      <Prose>
        <p>
          Light mode is the daytime hall. The page background is laminate gray with fine horizontal lines. Cards are
          warm paper. Type is near-black ink. The clock rim is graphite and the hand is brass.
        </p>
        <p>
          Dark mode is the same desk after the hall lights drop. The laminate goes charcoal, the paper card deepens, and
          the clock face stays readable. The toggle is labeled Light desk or Dark desk and is stored in this browser.
        </p>
        <p>
          The desk holds your sits, the filed sentences, a seven-day strip, and a CSV of minutes and scores. The office
          behind the desk holds people, roles, the job queue, the journal, and the sitEnabled flag.
        </p>
        <p>
          There is no checkout on the desk, no outbound email, no file upload, and no live model rewriting your numbers.
          The sentence is arithmetic.
        </p>
      </Prose>
    </main>
  );
}
