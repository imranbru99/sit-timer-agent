import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";
import { BOUNDARY } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Sit Timer desk, including roles and the limit on staff actions.",
};

export default function TermsPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Terms" title="Using this desk" lede="Sit Timer is a local record of timed sits. These terms describe that record." />
      <Prose>
        <p>You choose the numbers. The desk stores them and files one sentence from them. {BOUNDARY}</p>
        <p>
          Members edit their own sits. Staff can edit sits, run SIT_CHANGE, and manage the journal. Staff cannot edit
          role permissions or delete accounts. Those actions check the admin role on the server, even if a form is
          altered in the browser.
        </p>
        <p>
          Pricing text on this site describes the install. It is not an offer that charges a card. Contact messages are
          stored for the office and are not delivered by email.
        </p>
        <p>Keep at least one active admin. You cannot delete the account you are signed in with if it is the last admin.</p>
      </Prose>
    </main>
  );
}
