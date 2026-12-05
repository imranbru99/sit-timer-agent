import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";

export function canViewSit(user: SessionUser, ownerId: string) {
  if (user.role === "ADMIN" || can(user, "sits.read.all")) return true;
  return user.id === ownerId && can(user, "sits.read.own");
}

export function canEditSit(user: SessionUser, ownerId: string) {
  if (user.role === "ADMIN" || can(user, "sits.write.all")) return true;
  return user.id === ownerId && can(user, "sits.write.own");
}

export function canWriteSits(user: SessionUser) {
  return user.role === "ADMIN" || can(user, "sits.write.own") || can(user, "sits.write.all");
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (actor.role === "USER" || !can(actor, "sits.write.all")) {
    return can(actor, "sits.write.own") || actor.role === "ADMIN" ? actor.id : null;
  }
  const id = requested || actor.id;
  const owner = await prisma.user.findUnique({ where: { id } });
  if (!owner || !owner.active) return null;
  return owner.id;
}
