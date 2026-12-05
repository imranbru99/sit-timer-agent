"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { noteHeld } from "@/lib/guard";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, validEmail } from "@/lib/validators";
import { getSessionUser } from "@/server/session";

export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const subject = cleanText(formData.get("subject"), 140);
  const message = cleanText(formData.get("message"), 2000);
  if (name.length < 2) return { error: "Enter your name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  if (subject.length < 3) return { error: "Enter a subject." };
  if (message.length < 8) return { error: "Write a message of at least 8 characters." };

  const actor = await getSessionUser();
  if (noteHeld(subject) || noteHeld(message) || noteHeld(name)) {
    await writeAudit(actor?.id ?? null, "message.hold", "ContactMessage", null, "A message was not stored and was not shown.");
    redirect("/matter");
  }

  await prisma.contactMessage.create({
    data: { name, email, subject, message, userId: actor?.id },
  });
  await writeAudit(actor?.id ?? null, "message.create", "ContactMessage", null, `Message from ${email}: ${subject}.`);
  revalidatePath("/admin/contacts");
  redirect("/contact?saved=1");
}
