"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Segoe UI, sans-serif", background: "#d9d7d1", color: "#24262a", padding: "2rem" }}>
        <main id="main">
          <h1>Sit Timer could not finish this view</h1>
          <p>The desk is unchanged. A filed sentence is written only by a SIT_CHANGE job.</p>
          {error.digest ? <p>Reference {error.digest}</p> : null}
          <button type="button" onClick={() => reset()}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
