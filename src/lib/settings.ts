import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function sitEnabled() {
  return (await getSetting("sitEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, deskName, enabled] = await Promise.all([
    getSetting("companyName", "Sit Timer"),
    getSetting("supportEmail", "hello@sittimer.test"),
    getSetting("deskName", "Exam-gray desk"),
    getSetting("sitEnabled", "true"),
  ]);
  return { companyName, supportEmail, deskName, sitEnabled: enabled === "true" };
}
