import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Everything is public reading material, so every crawler is welcome —
 * search engines and AI search bots alike. The two personal screens are kept
 * out of results with a `noindex` tag on the pages themselves, not here, so
 * crawlers can still read that tag.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
