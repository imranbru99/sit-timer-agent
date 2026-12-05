import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/dashboard", "/sits", "/clock", "/change", "/week", "/export", "/guide", "/notifications", "/profile", "/settings", "/matter", "/forbidden", "/api"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
