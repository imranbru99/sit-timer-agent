import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { SitForm } from "@/components/forms";
import { isoDate } from "@/lib/dates";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "New sit", robots: { index: false, follow: false } };

export default async function NewSitPage() {
  await requireUser();
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="New sit" title="Write four numbers" lede="The preview builds the sentence before you save. Saving queues SIT_CHANGE." />
      <SitForm area="desk" satOn={isoDate(new Date())} planned={30} sat={0} worryBefore={0} worryAfter={0} note="" />
    </main>
  );
}
