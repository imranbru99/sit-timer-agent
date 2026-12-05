"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText, slugify } from "@/lib/validators";
import { requirePermission } from "@/server/session";

function refreshContent() {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/pricing");
  revalidatePath("/faq");
  revalidatePath("/admin/blog");
  revalidatePath("/admin/testimonials");
  revalidatePath("/admin/pricing");
  revalidatePath("/admin/media");
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 280);
  const content = String(formData.get("content") || "").trim().slice(0, 20000);
  const authorName = cleanText(formData.get("authorName"), 80);
  const published = formData.get("published") === "on";
  const slug = slugify(String(formData.get("slug") || title));
  if (title.length < 4) return { error: "Enter a title." };
  if (excerpt.length < 12) return { error: "Enter a short excerpt." };
  if (content.length < 40) return { error: "Write the post before saving it." };
  if (authorName.length < 2) return { error: "Enter the author name." };

  const clash = await prisma.blogPost.findFirst({
    where: id ? { slug, NOT: { id } } : { slug },
  });
  if (clash) return { error: "That slug is already used." };

  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return { error: "That post is not in the journal." };
    await prisma.blogPost.update({
      where: { id },
      data: { title, excerpt, content, authorName, published, slug },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, `Updated ${slug}.`);
  } else {
    const created = await prisma.blogPost.create({
      data: { title, excerpt, content, authorName, published, slug },
    });
    await writeAudit(actor.id, "blog.create", "BlogPost", created.id, `Created ${slug}.`);
    refreshContent();
    revalidatePath(`/blog/${slug}`);
    redirect(`/admin/blog/${created.id}?saved=1`);
  }

  refreshContent();
  revalidatePath(`/blog/${slug}`);
  redirect(`/admin/blog/${id}?saved=1`);
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/blog/${id}?error=confirm`);
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) redirect("/admin/blog");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, `Removed ${post.slug}.`);
  refreshContent();
  redirect("/admin/blog?saved=1");
}

export async function saveTestimonial(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = cleanText(formData.get("quote"), 400);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const published = formData.get("published") === "on";
  if (name.length < 2 || quote.length < 12) return { error: "Enter a name and a quote." };
  const data = {
    name,
    role,
    quote,
    published,
    sortOrder: Number.isFinite(sortOrder) ? Math.max(0, Math.min(99, Math.round(sortOrder))) : 0,
  };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
    await writeAudit(actor.id, "quote.update", "Testimonial", id, `Updated quote by ${name}.`);
  } else {
    const created = await prisma.testimonial.create({ data });
    await writeAudit(actor.id, "quote.create", "Testimonial", created.id, `Added quote by ${name}.`);
  }
  refreshContent();
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect("/admin/testimonials?error=confirm");
  const row = await prisma.testimonial.findUnique({ where: { id } });
  if (!row) redirect("/admin/testimonials");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "quote.delete", "Testimonial", id, `Removed quote by ${row.name}.`);
  refreshContent();
  redirect("/admin/testimonials?saved=1");
}

export async function savePlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const price = cleanText(formData.get("price"), 40);
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 240);
  const features = String(formData.get("features") || "").trim().slice(0, 1000);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const highlighted = formData.get("highlighted") === "on";
  if (name.length < 2 || price.length < 1) return { error: "Enter a plan name and a price." };
  const data = {
    name,
    price,
    period: period || "install",
    description,
    features,
    highlighted,
    sortOrder: Number.isFinite(sortOrder) ? Math.max(0, Math.min(99, Math.round(sortOrder))) : 0,
  };
  if (id) {
    await prisma.pricingPlan.update({ where: { id }, data });
    await writeAudit(actor.id, "plan.update", "PricingPlan", id, `Updated plan ${name}.`);
  } else {
    const created = await prisma.pricingPlan.create({ data });
    await writeAudit(actor.id, "plan.create", "PricingPlan", created.id, `Added plan ${name}.`);
  }
  refreshContent();
  redirect("/admin/pricing?saved=1");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect("/admin/pricing?error=confirm");
  const row = await prisma.pricingPlan.findUnique({ where: { id } });
  if (!row) redirect("/admin/pricing");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, `Removed plan ${row.name}.`);
  refreshContent();
  redirect("/admin/pricing?saved=1");
}

export async function saveMedia(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.write");
  const name = cleanText(formData.get("name"), 80);
  const path = cleanText(formData.get("path"), 160);
  const mime = cleanText(formData.get("mime"), 80);
  const note = cleanText(formData.get("note"), 240);
  if (name.length < 2 || !path.startsWith("/")) return { error: "Enter a name and a path that starts with /." };
  if (!mime) return { error: "Enter a mime type." };
  const created = await prisma.mediaAsset.create({ data: { name, path, mime, note } });
  await writeAudit(actor.id, "media.create", "MediaAsset", created.id, `Registered ${name} at ${path}.`);
  refreshContent();
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect("/admin/media?error=confirm");
  const row = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!row) redirect("/admin/media");
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, `Removed register entry ${row.name}.`);
  refreshContent();
  redirect("/admin/media?saved=1");
}

export async function deleteMessage(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/contacts/${id}?error=confirm`);
  const row = await prisma.contactMessage.findUnique({ where: { id } });
  if (!row) redirect("/admin/contacts");
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit(actor.id, "message.delete", "ContactMessage", id, `Removed message from ${row.email}.`);
  revalidatePath("/admin/contacts");
  redirect("/admin/contacts?saved=1");
}
