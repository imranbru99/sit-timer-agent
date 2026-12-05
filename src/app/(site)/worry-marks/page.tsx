import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";
import { BOUNDARY } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Worry marks",
  description: "Worry before and worry after are whole numbers from 0 to 10. The change is after minus before.",
};

export default function WorryPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Marks"
        title="Worry before and worry after"
        lede="Each mark is a whole number you choose, from 0 to 10. Sit Timer stores both and subtracts them."
      />
      <Prose>
        <p>
          Worry before is the mark at the start of the sit. Worry after is the mark when you stop. They are not averaged
          with anyone else’s desk, and they are not compared with a clinical scale inside this product.
        </p>
        <p>
          The change is after minus before. Before 8 and after 5 produce -3. Before 4 and after 6 produce 2. Before 3
          and after 3 produce 0. Only the negative result carries a sign in the sentence.
        </p>
        <p>
          A lower after mark is still just a lower number. The desk colors a negative change in the quiet green of the
          inner ring and a positive change in brass. Those colors help the eye. They are not a verdict.
        </p>
        <p>{BOUNDARY}</p>
      </Prose>
    </main>
  );
}
