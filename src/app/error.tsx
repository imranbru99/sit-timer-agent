"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap page">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <p className="kicker">Sit Timer</p>
      <h1>This page did not open</h1>
      <p>The exam-gray desk hit a problem while drawing this view. Your sits were not rewritten from this screen.</p>
      {error.digest ? <p className="muted">Reference {error.digest}</p> : null}
      <button className="btn btn-slate" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
