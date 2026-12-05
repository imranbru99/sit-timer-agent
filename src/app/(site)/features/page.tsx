import type { Metadata } from "next";
import { PageHead } from "@/components/bits";

export const metadata: Metadata = {
  title: "Features",
  description: "Round clock, sit rows, SIT_CHANGE, sitEnabled, CSV export, roles, and a light or dark desk.",
};

const features = [
  ["Round clock", "A drawn clock face shows planned minutes on the outer ring and minutes sat on the hand."],
  ["Four-number row", "Planned minutes, minutes sat, worry before, and worry after live on one card."],
  ["SIT_CHANGE", "A database job files the sentence. Run it from the office button or npm run jobs."],
  ["sitEnabled", "The flag lets the job write the sentence or record a skip without erasing an older line."],
  ["Ordinary notes", "A short note can sit beside the numbers. A note that needs emergency care is not stored."],
  ["CSV", "Download planned, sat, before, and after. Notes and filed sentences stay on the desk."],
  ["Roles", "Admin, staff, and member. Staff cannot edit roles or delete accounts."],
  ["Light and dark", "The exam-gray desk has a daytime laminate and a night hall. The choice stays in this browser."],
];

export default function FeaturesPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Features" title="What the desk actually does" lede="Each piece is a record or a job. None of them send mail, take payment, or rewrite your marks." />
      <div className="card-grid">
        {features.map(([title, body]) => (
          <article className="card" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
