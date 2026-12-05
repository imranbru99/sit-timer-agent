import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap page">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <p className="kicker">Sit Timer</p>
      <h1>That page is not on the desk</h1>
      <p>The address does not match a public page, a sit, or an office screen.</p>
      <Link className="btn btn-slate" href="/">
        Front page
      </Link>
    </main>
  );
}
