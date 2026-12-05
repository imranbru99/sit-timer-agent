import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";
import { EXAMPLE_LINE } from "@/lib/copy";

export const metadata: Metadata = {
  title: "The filed sentence",
  description: "SIT_CHANGE writes Sat of planned minutes and Worry change with the signed difference.",
};

export default function SentencePage() {
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Sentence"
        title="One line, four numbers"
        lede="The filed sentence names the minutes sat, the minutes planned, and the worry change."
      />
      <Prose>
        <p className="sentence">{EXAMPLE_LINE}</p>
        <p>
          Read it as two clauses. The first clause is the sit: minutes sat, then the word of, then planned minutes. The
          second clause is the arithmetic: worry after minus worry before.
        </p>
        <p>
          Sat 20 of 20. Worry change 2. is a full block whose after mark is two higher than the before mark. Sat 10 of
          15. Worry change 0. is a shorter sit whose marks match. The seed row on a fresh install is the -3 example.
        </p>
        <p>
          The sentence does not include the note, the person’s name, or the calendar date. Those stay on the desk card.
          The CSV leaves the sentence out as well and keeps only the minutes and the scores.
        </p>
      </Prose>
    </main>
  );
}
