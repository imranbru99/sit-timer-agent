import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/bits";
import { ProfileForm } from "@/components/forms";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Profile", robots: { index: false, follow: false } };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Profile" title={user.name} lede={`${user.email} · ${user.role}`} />
      <Flash saved={query.saved} />
      <ProfileForm name={user.name} phone={user.phone} address={user.address} />
    </main>
  );
}
