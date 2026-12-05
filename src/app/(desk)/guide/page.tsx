import type { Metadata } from "next";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";
import { EXAMPLE_LINE } from "@/lib/copy";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = { title: "Guide", robots: { index: false, follow: false } };

export default async function GuidePage() {
  const brand = await publicBrand();
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Guide" title="Using this desk" lede={`${brand.deskName} on ${brand.companyName}.`} />
      <Prose>
        <p>Store a sit with planned minutes, minutes sat, worry before, and worry after. Worry marks are whole numbers from 0 to 10.</p>
        <p>Saving queues SIT_CHANGE. The office runs due jobs with the button on the jobs page. The same run is npm run jobs.</p>
        <p>
          sitEnabled is {brand.sitEnabled ? "on" : "off"}. When it is on, the job files a sentence such as {EXAMPLE_LINE}{" "}
          for planned 30, sat 25, before 8, and after 5. When it is off, the job skips and leaves the sentence untouched.
        </p>
        <p>
          A negative change keeps the minus sign because the change is after minus before. The CSV columns are planned,
          sat, before, and after.
        </p>
        <p>
          If a note contains kill myself, suicide, want to die, or end my life, it is not stored. The page shows only:
          You matter. Contact local emergency services. US 988.
        </p>
        <p>Staff can edit sits and run jobs. Staff cannot edit roles or delete accounts. Those checks are in the server actions.</p>
      </Prose>
    </main>
  );
}
