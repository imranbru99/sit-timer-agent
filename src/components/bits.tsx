import Link from "next/link";
import { worryChange, changeTone } from "@/lib/sits";

export function PageHead({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="page-head">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

const ERROR_TEXT: Record<string, string> = {
  confirm: "Confirm the action before it runs.",
  self: "You cannot delete the account you are signed in with.",
  "last-admin": "Keep at least one active admin.",
  description: "Write a role description of at least 8 characters.",
  email: "Enter a valid support email.",
  fields: "Check the fields and try again.",
  sit: "That sit is not on the desk.",
};

export function Flash({
  saved,
  error,
  processed,
  completed,
  failed,
}: {
  saved?: string;
  error?: string;
  processed?: string;
  completed?: string;
  failed?: string;
}) {
  if (processed) {
    return (
      <p className="flash" role="status">
        Processed {processed}. Completed {completed || "0"}. Failed {failed || "0"}.
      </p>
    );
  }
  if (saved) return <p className="flash" role="status">Saved.</p>;
  if (!error) return null;
  return (
    <p className="error" role="alert">
      {ERROR_TEXT[error] || "That action did not finish."}
    </p>
  );
}

export function ChangeValue({ before, after }: { before: number; after: number }) {
  const change = worryChange(before, after);
  return <span className={`num ${changeTone(before, after)}`}>{change}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="muted">{children}</p>;
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="back-link" href={href}>
      {children}
    </Link>
  );
}
