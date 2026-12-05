import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/bits";
import { Prose } from "@/components/prose";
import { EXAMPLE_LINE } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Server note",
  description: "What Sit Timer shows when a page fails on the server.",
};

export default function ServerErrorPage() {
  return (
    <main id="main" className="wrap page stack">
      <PageHead kicker="Server note" title="When a page fails on the server" lede="This note explains the failure screen. It is not itself an error." />
      <Prose>
        <p>
          If a view throws while it is being drawn, Sit Timer shows a short failure page and a way to try again. A
          failure does not rewrite your sits and does not file a sentence by itself.
        </p>
        <p>
          When the page comes back, the rule is unchanged. SIT_CHANGE still writes a line such as {EXAMPLE_LINE} from
          the four numbers on the row, and only when sitEnabled is on.
        </p>
      </Prose>
      <Link className="btn btn-slate" href="/">
        Front page
      </Link>
    </main>
  );
}
