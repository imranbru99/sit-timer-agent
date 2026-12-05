import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/bits";
import { SettingsForm } from "@/components/forms";
import { publicBrand } from "@/lib/settings";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Settings", robots: { index: false, follow: false } };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const brand = await publicBrand();
  return (
    <main id="main" className="wrap page">
      <PageHead kicker="Office" title="Install settings" lede="sitEnabled controls whether SIT_CHANGE writes the filed sentence." />
      <Flash saved={query.saved} error={query.error} />
      <SettingsForm
        companyName={brand.companyName}
        supportEmail={brand.supportEmail}
        deskName={brand.deskName}
        sitEnabled={brand.sitEnabled}
      />
    </main>
  );
}
