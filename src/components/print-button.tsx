"use client";

export function PrintButton({ label = "Print this sit" }: { label?: string }) {
  return (
    <button className="btn btn-quiet no-print" type="button" onClick={() => window.print()}>
      {label}
    </button>
  );
}
