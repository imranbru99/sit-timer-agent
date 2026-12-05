import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { RoundClock } from "@/components/clock";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "The round clock",
  description: "The Sit Timer clock is a round face. The outer ring is planned minutes and the hand is minutes sat.",
};

export default function ClockPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Clock"
        title="A round clock on the desk"
        lede="The face holds one hour. Twelve, three, six, and nine are marked. The brass hand points at the minutes you sat."
      />
      <div className="sit-layout">
        <Prose>
          <p>
            Exam halls still use a round clock because a glance is enough. Sit Timer keeps that shape. It is drawn on
            the page, not uploaded as a picture file.
          </p>
          <p>
            The outer ring fills with the minutes you planned, up to sixty on the face. The inner ring and the hand
            follow the minutes you sat. A planned block of 30 fills half the outer ring. Twenty-five minutes sat puts
            the hand on the 5.
          </p>
          <p>
            If a sit runs past sixty minutes, the face wraps through the hour and the caption keeps the full count. The
            filed sentence uses the full numbers, not the wrapped position of the hand.
          </p>
          <p>
            The clock is a picture of the row. It does not start a hidden timer in the background, and it does not
            decide the worry marks for you.
          </p>
        </Prose>
        <RoundClock planned={30} sat={25} label="Round clock for a 30 minute plan with 25 minutes sat." />
      </div>
    </main>
  );
}
