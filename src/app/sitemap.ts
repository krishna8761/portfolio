import type { MetadataRoute } from "next";
import { projects, thumbFor } from "@/content/site";
import { abs } from "@/lib/seo";

// Bump when content meaningfully changes; search engines use it to decide what to re-crawl.
// Keep it honest: dates that never match real changes get ignored.
const UPDATED = new Date("2026-12-29");
const LEGAL = new Date("2026-12-23");

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: { path: string; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/work", priority: 0.9, changeFrequency: "weekly" },
    { path: "/capabilities", priority: 0.8, changeFrequency: "monthly" },
    { path: "/process", priority: 0.7, changeFrequency: "monthly" },
    { path: "/engagements", priority: 0.8, changeFrequency: "monthly" },
    { path: "/studio", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.9, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.3, changeFrequency: "monthly" },
  ];
  return [
    ...routes.map((r) => ({ url: abs(r.path), lastModified: r.path === "/privacy" || r.path === "/terms" ? LEGAL : UPDATED, changeFrequency: r.changeFrequency, priority: r.priority })),
    ...projects.map((p) => ({
      url: abs(`/work/${p.slug}`),
      lastModified: UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      ...(thumbFor(p) ? { images: [abs(thumbFor(p)!)] } : {}),
    })),
  ];
}
