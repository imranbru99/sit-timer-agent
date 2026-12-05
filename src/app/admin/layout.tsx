import { AdminShell } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([
    requireDesk(),
    publicBrand().catch(() => ({
      companyName: "Sit Timer",
      supportEmail: "hello@sittimer.test",
      deskName: "Exam-gray desk",
      sitEnabled: true,
    })),
  ]);
  return (
    <AdminShell user={user} deskName={brand.deskName}>
      {children}
    </AdminShell>
  );
}
