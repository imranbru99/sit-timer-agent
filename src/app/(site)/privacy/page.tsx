import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Sit Timer stores: sits, accounts, an httpOnly session cookie, and a CSV of minutes and scores.",
};

export default function PrivacyPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Privacy" title="What stays on this install" lede="Sit Timer keeps its data in a SQLite file on the machine that runs it." />
      <Prose>
        <p>
          An account stores a name, email, optional phone and address, a password hash, a role, and whether you want a
          notice when a sentence is filed. The session is an HS256 JWT in an httpOnly cookie. The cookie is not readable
          by page scripts.
        </p>
        <p>
          A sit stores the day, planned minutes, minutes sat, worry before, worry after, an optional note, and the filed
          sentence after SIT_CHANGE runs. The CSV download has four columns only: planned, sat, before, and after.
        </p>
        <p>
          A note or a contact message that contains kill myself, suicide, want to die, or end my life is not written to
          the database. The audit records that something was held back, without copying the words. The next screen shows
          only: You matter. Contact local emergency services. US 988.
        </p>
        <p>There is no Redis cache, no outbound email, no payment processor, and no file upload.</p>
      </Prose>
    </main>
  );
}
