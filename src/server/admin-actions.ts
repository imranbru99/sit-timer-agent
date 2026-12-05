"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueSitChange, processDueJobs } from "@/lib/jobs";
import { can, isAdmin } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, validEmail } from "@/lib/validators";
import { requireDesk, requirePermission } from "@/server/session";

function bounce(path: string): never {
  revalidatePath(path);
  revalidatePath("/admin");
  redirect(`${path}?saved=1`);
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  const roleId = String(formData.get("roleId") || "");
  const active = formData.get("active") === "on";
  const notifyOnSit = formData.get("notifyOnSit") === "on";
  const password = String(formData.get("password") || "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };

  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "Choose a role." };
  if (!isAdmin(actor) && role.name === "ADMIN") {
    return { error: "Staff accounts cannot assign the admin role." };
  }

  if (id) {
    const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!existing) return { error: "Account not found." };
    if (!isAdmin(actor) && existing.role.name === "ADMIN") {
      return { error: "Staff accounts cannot edit an admin." };
    }
    const clash = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (clash) return { error: "That email is already in use." };
    if (existing.role.name === "ADMIN" && role.name !== "ADMIN") {
      const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true, NOT: { id } } });
      if (admins < 1) return { error: "Keep at least one admin account." };
    }
    if (password && (password.length < 8 || password.length > 72)) {
      return { error: "A replacement password must be 8 to 72 characters." };
    }
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        address,
        roleId,
        active,
        notifyOnSit,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
    });
    await writeAudit(actor.id, "user.update", "User", id, `Updated ${email}.`);
    bounce(`/admin/users/${id}`);
  }

  if (password.length < 8 || password.length > 72) return { error: "Set a password of 8 to 72 characters." };
  const clash = await prisma.user.findUnique({ where: { email } });
  if (clash) return { error: "That email is already in use." };
  const created = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      address,
      roleId,
      active,
      notifyOnSit,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  await writeAudit(actor.id, "user.create", "User", created.id, `Created ${email}.`);
  bounce(`/admin/users/${created.id}`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requireDesk();
  if (actor.role !== "ADMIN" || !isAdmin(actor) || !can(actor, "users.delete")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/users/${id}?error=confirm`);
  if (actor.id === id) redirect(`/admin/users/${id}?error=self`);
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) redirect("/admin/users");
  if (target.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true } });
    if (admins <= 1) redirect(`/admin/users/${id}?error=last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Deleted ${target.email}.`);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function saveRole(formData: FormData) {
  const actor = await requireDesk();
  if (actor.role !== "ADMIN" || !isAdmin(actor) || !can(actor, "roles.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  const description = cleanText(formData.get("description"), 400);
  const permissionIds = formData.getAll("permissionId").map((value) => String(value));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles");
  if (description.length < 8) redirect(`/admin/roles/${id}?error=description`);

  const permissions = await prisma.permission.findMany({ where: { id: { in: permissionIds } } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
  }
  await prisma.role.update({ where: { id }, data: { description } });
  await writeAudit(actor.id, "role.update", "Role", id, `Updated ${role.name} permissions (${permissions.length}).`);
  revalidatePath(`/admin/roles/${id}`);
  revalidatePath("/admin/roles");
  revalidatePath("/admin/permissions");
  redirect(`/admin/roles/${id}?saved=1`);
}

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("settings.write");
  const companyName = cleanText(formData.get("companyName"), 80) || "Sit Timer";
  const supportEmail = cleanEmail(formData.get("supportEmail")) || "hello@sittimer.test";
  const deskName = cleanText(formData.get("deskName"), 80) || "Exam-gray desk";
  const enabled = formData.get("sitEnabled") === "on" ? "true" : "false";
  if (!validEmail(supportEmail)) return { error: "Enter a valid support email." };

  const entries: Array<[string, string]> = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["deskName", deskName],
    ["sitEnabled", enabled],
  ];
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `sitEnabled=${enabled}.`);
  revalidatePath("/");
  revalidatePath("/admin/settings");
  revalidatePath("/dashboard");
  revalidatePath("/guide");
  redirect("/admin/settings?saved=1");
}

export async function enqueueSit(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const sitId = String(formData.get("sitId") || "");
  const area = String(formData.get("area") || "admin");
  const sit = await prisma.sit.findUnique({ where: { id: sitId }, include: { user: true } });
  if (!sit) redirect("/admin/jobs?error=sit");
  const job = await enqueueSitChange(sit.id, actor.id);
  await writeAudit(
    actor.id,
    "job.enqueue",
    "Job",
    job?.id ?? null,
    `SIT_CHANGE for ${sit.user.email}, planned ${sit.planned}, sat ${sit.sat}.`,
  );
  revalidatePath("/admin/jobs");
  if (job) redirect(`/admin/jobs/${job.id}?saved=1`);
  redirect(area === "desk" ? `/sits/${sitId}?saved=1` : `/admin/sits/${sitId}?saved=1`);
}

export async function processJobs() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}, completed ${summary.completed}, failed ${summary.failed}.`,
  );
  revalidatePath("/admin/jobs");
  revalidatePath("/admin/changes");
  revalidatePath("/admin/sits");
  revalidatePath("/change");
  revalidatePath("/sits");
  revalidatePath("/dashboard");
  revalidatePath("/clock");
  revalidatePath("/notifications");
  redirect(`/admin/jobs?saved=1&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function requeueJob(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const id = String(formData.get("id") || "");
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job || job.type !== "SIT_CHANGE") redirect("/admin/jobs");
  if (job.status === "pending" || job.status === "processing") redirect(`/admin/jobs/${id}`);
  await prisma.job.update({
    where: { id },
    data: { status: "pending", runAt: new Date(), lastError: "", result: "" },
  });
  await writeAudit(actor.id, "job.requeue", "Job", id, "Returned a SIT_CHANGE job to the queue.");
  revalidatePath(`/admin/jobs/${id}`);
  revalidatePath("/admin/jobs");
  redirect(`/admin/jobs/${id}?saved=1`);
}
