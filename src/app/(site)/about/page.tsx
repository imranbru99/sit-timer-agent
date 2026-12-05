import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";
import { BOUNDARY } from "@/lib/copy";

export const metadata: Metadata = {
  title: "About",
  description: "Sit Timer is an exam-gray desk with a round clock for recording a planned sit and two worry marks.",
};

export default function AboutPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="About"
        title="A desk for one timed sit"
        lede="Sit Timer is a quiet record. You plan a block of minutes, sit, then write what you sat and how worry marked the start and the end."
      />
      <Prose>
        <p>
          The surface is exam gray, the color of a laminate hall desk under a paper booklet. The clock is round, with a
          brass hand and twelve ticks. Nothing on the desk sells a subscription, sends mail, or uploads a file.
        </p>
        <p>
          A row has four numbers: planned minutes, minutes sat, worry before, and worry after. Worry marks are yours,
          from 0 to 10. The product subtracts them. It does not rename the result as a mood, a diagnosis, or a grade.
        </p>
        <p>{BOUNDARY}</p>
        <p>
          Sit Timer is published by Imran Ahmed. Messages from the contact form stay on this install. The public journal
          explains the clock, the sentence, and the CSV in plain language.
        </p>
      </Prose>
    </main>
  );
}
