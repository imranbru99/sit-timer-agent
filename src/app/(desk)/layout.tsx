import { DeskShell } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([
    requireUser(),
    publicBrand().catch(() => ({
      companyName: "Sit Timer",
      supportEmail: "hello@sittimer.test",
      deskName: "Exam-gray desk",
      sitEnabled: true,
    })),
  ]);
  return (
    <DeskShell user={user} deskName={brand.deskName}>
      {children}
    </DeskShell>
  );
}
