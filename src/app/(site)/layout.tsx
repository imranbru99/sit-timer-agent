import { SiteShell } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([
    getSessionUser().catch(() => null),
    publicBrand().catch(() => ({
      companyName: "Sit Timer",
      supportEmail: "hello@sittimer.test",
      deskName: "Exam-gray desk",
      sitEnabled: true,
    })),
  ]);
  return (
    <SiteShell user={user} deskName={brand.deskName}>
      {children}
    </SiteShell>
  );
}
