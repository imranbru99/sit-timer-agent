import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const paths = [
  "",
  "/about",
  "/how-it-works",
  "/the-clock",
  "/exam-desk",
  "/worry-marks",
  "/filed-sentence",
  "/features",
  "/practice",
  "/comparison",
  "/pricing",
  "/faq",
  "/blog",
  "/contact",
  "/privacy",
  "/terms",
  "/disclaimer",
  "/accessibility",
  "/server-error",
  "/login",
  "/register",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  const pages = paths.map((path) => ({
    url: `${base}${path || "/"}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.6,
  }));
  try {
    const posts = await prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
    return [
      ...pages,
      ...posts.map((post) => ({
        url: `${base}/blog/${post.slug}`,
        lastModified: post.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ];
  } catch {
    return pages;
  }
}
