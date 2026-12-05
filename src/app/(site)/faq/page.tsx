import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { EXAMPLE_LINE } from "@/lib/copy";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about worry change, the minus sign, sitEnabled, the CSV, staff limits, and notes that are not stored.",
};

const faqs = [
  ["What does a row store?", "Planned minutes, minutes sat, worry before from 0 to 10, and worry after from 0 to 10. A note is optional."],
  ["How is worry change calculated?", "Worry after minus worry before. The job does not take an absolute value and does not add a plus sign."],
  ["What does a negative change look like?", `The worked example files ${EXAMPLE_LINE} The minus sign stays in the sentence.`],
  ["What if the marks match?", "The sentence ends with Worry change 0."],
  ["What if sitEnabled is off?", "SIT_CHANGE records a skip. It does not write a sentence and it does not erase one that is already filed."],
  ["What is in the CSV?", "Four columns: planned, sat, before, after. Notes and filed sentences are not in the file."],
  ["Can staff delete users or edit roles?", "No. Those server actions require the admin role. Staff can keep sits, run jobs, and edit the journal."],
  ["What if a note needs emergency care?", "If it contains kill myself, suicide, want to die, or end my life, the note is not stored. The screen shows only: You matter. Contact local emergency services. US 988."],
  ["Does Sit Timer diagnose anxiety?", "No. The marks are numbers you choose. The change is subtraction."],
  ["Is there email or payment?", "No. Contact messages stay on this install. Pricing pages do not check out."],
];

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
  return (
    <main id="main" className="wrap page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHead kicker="FAQ" title="Questions the desk can answer" />
      <div className="stack">
        {faqs.map(([question, answer]) => (
          <article className="card" key={question}>
            <h2>{question}</h2>
            <p>{answer}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
