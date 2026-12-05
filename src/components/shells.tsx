import Link from "next/link";
import { logout } from "@/server/auth-actions";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SessionUser } from "@/lib/types";

const siteLinks = [
  ["/exam-desk", "Desk"],
  ["/the-clock", "Clock"],
  ["/how-it-works", "Filing"],
  ["/worry-marks", "Worry marks"],
  ["/blog", "Journal"],
  ["/pricing", "Pricing"],
];

const deskLinks = [
  ["/dashboard", "Desk"],
  ["/sits", "Sits"],
  ["/sits/new", "New sit"],
  ["/clock", "Clock"],
  ["/change", "Sentences"],
  ["/week", "Week"],
  ["/export", "CSV"],
  ["/guide", "Guide"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
  ["/settings", "Settings"],
];

const adminLinks = [
  ["/admin", "Office"],
  ["/admin/sits", "Sits"],
  ["/admin/changes", "Sentences"],
  ["/admin/charts", "Charts"],
  ["/admin/users", "People"],
  ["/admin/roles", "Roles"],
  ["/admin/jobs", "Jobs"],
  ["/admin/settings", "Settings"],
  ["/admin/blog", "Journal"],
  ["/admin/contacts", "Messages"],
];

function Brand({ href, deskName }: { href: string; deskName: string }) {
  return (
    <Link className="brand" href={href}>
      <span className="brand-mark" aria-hidden="true" />
      <span>
        <strong>Sit Timer</strong>
        <small>{deskName}</small>
      </span>
    </Link>
  );
}

export function SiteShell({
  children,
  user,
  deskName,
}: {
  children: React.ReactNode;
  user: SessionUser | null;
  deskName: string;
}) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap header-row">
          <Brand href="/" deskName={deskName} />
          <nav className="nav" aria-label="Public">
            {siteLinks.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            {user ? (
              <>
                <Link className="btn btn-quiet" href="/dashboard">
                  Open desk
                </Link>
                {user.role !== "USER" ? (
                  <Link className="btn btn-quiet" href="/admin">
                    Office
                  </Link>
                ) : null}
                <form action={logout}>
                  <button className="btn btn-ghost" type="submit">
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link className="btn btn-quiet" href="/login">
                  Sign in
                </Link>
                <Link className="btn btn-slate" href="/register">
                  Open a desk
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <p className="kicker">Sit Timer</p>
            <p>An exam-gray desk and a round clock. One sit stores planned minutes, minutes sat, worry before, and worry after.</p>
          </div>
          <nav aria-label="Footer">
            <Link href="/about">About</Link>
            <Link href="/features">Features</Link>
            <Link href="/practice">Practice</Link>
            <Link href="/filed-sentence">Filed sentence</Link>
            <Link href="/comparison">Comparison</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <nav aria-label="Policies">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/disclaimer">Disclaimer</Link>
            <Link href="/accessibility">Accessibility</Link>
            <Link href="/server-error">Server note</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}

export function DeskShell({ children, user, deskName }: { children: React.ReactNode; user: SessionUser; deskName: string }) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap header-row">
          <Brand href="/dashboard" deskName={deskName} />
          <nav className="nav desk-nav" aria-label="Desk">
            {deskLinks.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
            {user.role !== "USER" ? <Link href="/admin">Office</Link> : null}
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            <span className="who">{user.name}</span>
            <form action={logout}>
              <button className="btn btn-ghost" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
    </>
  );
}

export function AdminShell({ children, user, deskName }: { children: React.ReactNode; user: SessionUser; deskName: string }) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap header-row">
          <Brand href="/admin" deskName={deskName} />
          <nav className="nav admin-nav" aria-label="Office">
            {adminLinks.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
            <Link href="/dashboard">Desk</Link>
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            <span className="who">
              {user.role} · {user.name}
            </span>
            <form action={logout}>
              <button className="btn btn-ghost" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="wrap subnav">
        <Link href="/admin/permissions">Permissions</Link>
        <Link href="/admin/audit">Audit</Link>
        <Link href="/admin/notifications">Notices</Link>
        <Link href="/admin/testimonials">Quotes</Link>
        <Link href="/admin/pricing">Pricing</Link>
        <Link href="/admin/media">Media</Link>
        <Link href="/admin/users/new">New person</Link>
        <Link href="/admin/sits/new">New sit</Link>
        <Link href="/admin/blog/new">New post</Link>
      </div>
      {children}
    </>
  );
}
