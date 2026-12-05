"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  if (name.length < 2) return { error: "Enter your name." };

  await prisma.user.update({
    where: { id: actor.id },
    data: { name, phone, address },
  });
  await writeAudit(actor.id, "profile.update", "User", actor.id, `Updated profile for ${actor.email}.`);
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  redirect("/profile?saved=1");
}

export async function saveDeskSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const current = String(formData.get("current") || "");
  const password = String(formData.get("password") || "");
  const notifyOnSit = formData.get("notifyOnSit") === "on";
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user) return { error: "Account not found." };

  let passwordHash: string | undefined;
  if (password) {
    if (password.length < 8 || password.length > 72) {
      return { error: "A replacement password must be 8 to 72 characters." };
    }
    const match = await bcrypt.compare(current, user.passwordHash);
    if (!match) return { error: "Current password does not match." };
    passwordHash = await bcrypt.hash(password, 10);
  }

  await prisma.user.update({
    where: { id: actor.id },
    data: { notifyOnSit, ...(passwordHash ? { passwordHash } : {}) },
  });
  await writeAudit(actor.id, "settings.desk", "User", actor.id, `Desk notice preference set to ${notifyOnSit}.`);
  revalidatePath("/settings");
  redirect("/settings?saved=1");
}

export async function markNotificationRead(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const notice = await prisma.notification.findUnique({ where: { id } });
  if (!notice || notice.userId !== actor.id) redirect("/notifications");
  await prisma.notification.update({ where: { id }, data: { read: true } });
  revalidatePath("/notifications");
  revalidatePath("/dashboard");
  redirect("/notifications");
}

export async function markAllNotificationsRead() {
  const actor = await requireUser();
  await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
  revalidatePath("/notifications");
  revalidatePath("/dashboard");
  redirect("/notifications");
}
