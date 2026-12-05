"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditSit, canWriteSits, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { noteHeld } from "@/lib/guard";
import { enqueueSitChange } from "@/lib/jobs";
import { sitLine } from "@/lib/sits";
import type { FormState } from "@/lib/types";
import { parseSit } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refreshDesk(id?: string) {
  const paths = [
    "/dashboard",
    "/sits",
    "/clock",
    "/change",
    "/week",
    "/export",
    "/admin",
    "/admin/sits",
    "/admin/changes",
    "/admin/charts",
    "/notifications",
  ];
  for (const path of paths) revalidatePath(path);
  if (id) {
    revalidatePath(`/sits/${id}`);
    revalidatePath(`/admin/sits/${id}`);
  }
}

function destination(area: string, id: string) {
  return area === "admin" ? `/admin/sits/${id}` : `/sits/${id}`;
}

async function holdNote(actorId: string, entityId: string | null): Promise<never> {
  await writeAudit(actorId, "sit.hold", "Sit", entityId, "A note was not stored and was not shown.");
  redirect("/matter");
}

export async function saveSit(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteSits(actor)) return { error: "You cannot store a sit on this desk." };

  const id = String(formData.get("id") || "");
  const area = String(formData.get("area") || "desk");
  const parsed = parseSit(formData);
  if (!parsed.ok) return { error: parsed.error };

  if (noteHeld(parsed.data.note)) {
    await holdNote(actor.id, id || null);
  }

  const linePreview = sitLine(parsed.data.planned, parsed.data.sat, parsed.data.worryBefore, parsed.data.worryAfter);

  if (id) {
    const existing = await prisma.sit.findUnique({ where: { id } });
    if (!existing) return { error: "That sit is not on the desk." };
    if (!canEditSit(actor, existing.userId)) return { error: "You cannot edit that sit." };

    const numbersChanged =
      existing.planned !== parsed.data.planned ||
      existing.sat !== parsed.data.sat ||
      existing.worryBefore !== parsed.data.worryBefore ||
      existing.worryAfter !== parsed.data.worryAfter;

    await prisma.sit.update({
      where: { id },
      data: {
        satOn: parsed.data.satOn,
        planned: parsed.data.planned,
        sat: parsed.data.sat,
        worryBefore: parsed.data.worryBefore,
        worryAfter: parsed.data.worryAfter,
        note: parsed.data.note,
        ...(numbersChanged ? { filedLine: "" } : {}),
      },
    });
    if (numbersChanged) await enqueueSitChange(id, actor.id);
    await writeAudit(
      actor.id,
      "sit.update",
      "Sit",
      id,
      `Updated ${isoDate(parsed.data.satOn)}. Ready to file ${linePreview}`,
    );
    refreshDesk(id);
    redirect(`${destination(area, id)}?saved=1`);
  }

  const ownerId = await resolveOwnerId(actor, String(formData.get("ownerId") || ""));
  if (!ownerId) return { error: "Choose a person who still has an active desk." };

  const created = await prisma.sit.create({
    data: {
      userId: ownerId,
      satOn: parsed.data.satOn,
      planned: parsed.data.planned,
      sat: parsed.data.sat,
      worryBefore: parsed.data.worryBefore,
      worryAfter: parsed.data.worryAfter,
      note: parsed.data.note,
      filedLine: "",
    },
  });
  await enqueueSitChange(created.id, actor.id);
  await writeAudit(actor.id, "sit.create", "Sit", created.id, `Stored ${isoDate(parsed.data.satOn)}. Ready to file ${linePreview}`);
  refreshDesk(created.id);
  redirect(`${destination(area, created.id)}?saved=1`);
}

export async function deleteSit(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const area = String(formData.get("area") || "desk");
  const sit = await prisma.sit.findUnique({ where: { id } });
  if (!sit) redirect(area === "admin" ? "/admin/sits" : "/sits");
  if (!canEditSit(actor, sit.userId)) redirect("/forbidden");
  if (formData.get("confirm") !== "on") redirect(`${destination(area, id)}?error=confirm`);
  await prisma.sit.delete({ where: { id } });
  await writeAudit(actor.id, "sit.delete", "Sit", id, `Removed the sit for ${isoDate(sit.satOn)}.`);
  refreshDesk();
  redirect(area === "admin" ? "/admin/sits?saved=1" : "/sits?saved=1");
}
