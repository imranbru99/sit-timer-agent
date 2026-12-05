import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not allowed", robots: { index: false, follow: false } };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap page">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <p className="kicker">Office</p>
      <h1>That page is closed to this role</h1>
      <p className="lede">
        Staff can keep sits, run SIT_CHANGE, and edit the journal. Staff cannot edit roles or delete accounts. Those
        checks run in the server actions. A member desk stays on that member’s own sits.
      </p>
      <div className="row-actions">
        <Link className="btn btn-slate" href="/dashboard">
          Back to the desk
        </Link>
        <Link className="btn btn-quiet" href="/">
          Front page
        </Link>
      </div>
    </main>
  );
}
