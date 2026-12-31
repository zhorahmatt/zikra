import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/dzikr";
import { absoluteUrl } from "@/lib/site";

/** Indexable pages only: /perjalanan and /pengaturan are personal screens. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    ...CATEGORIES.map((c) => ({
      url: absoluteUrl(`/dzikir/${c.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    { url: absoluteUrl("/jadwal-sholat"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/tasbih"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/credits"), changeFrequency: "yearly", priority: 0.3 },
  ];
}
