import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "Practice",
  description: "How to record a sit on the exam-gray desk: plan, sit, write minutes, mark worry, save.",
};

export default function PracticePage() {
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Practice"
        title="A plain way to use the desk"
        lede="The clock does not coach you. This is the order the form expects."
      />
      <Prose>
        <p>Choose the day and the minutes you plan to sit. Thirty is the worked example. Any whole number from 1 to 240 is accepted.</p>
        <p>Sit at the desk for as long as you sit. When you stop, write the minutes you actually sat. Sitting 25 of a planned 30 is a valid row.</p>
        <p>Mark worry before and worry after from 0 to 10. Use the numbers you mean. The desk will subtract them later.</p>
        <p>Add an ordinary note if a sentence helps you remember the room: the gray desk, the round clock, a quiet hall. Then save.</p>
        <p>The desk queues SIT_CHANGE. An admin or a staff member can run due jobs from the office, and the same queue runs with npm run jobs. When sitEnabled is on, the sentence appears on the card.</p>
      </Prose>
    </main>
  );
}
