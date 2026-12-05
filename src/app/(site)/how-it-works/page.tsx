import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";
import { EXAMPLE_LINE } from "@/lib/copy";

export const metadata: Metadata = {
  title: "How a sit is filed",
  description: "SIT_CHANGE files Sat of planned minutes and the worry change, which is after minus before.",
};

export default function HowPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Filing"
        title="How a sit becomes a sentence"
        lede="Saving a sit queues SIT_CHANGE. The job reads the four numbers and writes one line when sitEnabled is on."
      />
      <Prose>
        <p>
          You enter the day, the minutes you planned, the minutes you sat, worry before, and worry after. An ordinary
          note can sit beside those numbers. The note is not part of the sentence.
        </p>
        <p>
          Worry change is worry after minus worry before. A result below zero keeps the minus sign. A result of zero is
          written as 0. A result above zero is written without a plus sign.
        </p>
        <p>
          The worked example is planned 30, sat 25, before 8, after 5. The filed line is {EXAMPLE_LINE}
        </p>
        <p>
          The same job runs from the office button and from <code>npm run jobs</code>. If sitEnabled is off, the job
          records a skip. It does not write a new sentence and it does not erase the one already stored.
        </p>
        <p>
          Changing any of the four numbers clears the filed sentence and queues the job again. Changing only the note
          leaves the sentence in place.
        </p>
      </Prose>
    </main>
  );
}
