import type { Metadata } from "next";

/**
 * Canonical origin of the deployed app. Every absolute URL in metadata, the
 * sitemap, robots.txt and structured data is built from this, so a preview or
 * a new domain only needs NEXT_PUBLIC_SITE_URL.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://dzkrr.thuuba.web.id").replace(/\/+$/, "");

export const SITE_NAME = "Dzkrr";
export const SITE_TITLE = "Dzkrr — Dzikir & Doa Harian";
export const SITE_TAGLINE = "Dzikir & Doa Harian";
export const SITE_DESCRIPTION =
  "Baca dzikir pagi, dzikir petang, dzikir setelah shalat, dan doa harian dengan teks Arab, latin, dan terjemahan Indonesia. Gratis, tanpa akun, bisa dipasang di ponsel.";

export const SITE_LOCALE = "id_ID";
export const SITE_LANG = "id-ID";

export const CREATOR = {
  name: "Rahmat Hidayat",
  url: "https://github.com/zhorahmatt",
  sameAs: ["https://github.com/zhorahmatt", "https://www.instagram.com/aaaso__/"],
};

/** The dataset the readings come from; credited on /credits. */
export const CONTENT_SOURCE_URL = "https://github.com/fitrahive/dua-dhikr";

export const OG_SIZE = { width: 1200, height: 630 };

export function absoluteUrl(path = "/"): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

type PageMetaInput = {
  /** Page title without the brand; the root layout appends " — Dzkrr". */
  title: string;
  /** Shorter title for link previews. Defaults to `title`. */
  shareTitle?: string;
  description: string;
  path: string;
  /**
   * Set to false when the route has its own `opengraph-image` file, so the
   * file's image is used instead of the site-wide card.
   */
  defaultImage?: boolean;
  /** Personal, device-only screens stay out of search results. */
  index?: boolean;
};

/**
 * Full per-page metadata. Next.js replaces nested objects such as `openGraph`
 * wholesale in child segments, so each page restates the complete set here
 * (site name, locale, image) rather than relying on the root layout.
 */
export function pageMetadata({
  title,
  shareTitle,
  description,
  path,
  defaultImage = true,
  index = true,
}: PageMetaInput): Metadata {
  const ogTitle = `${shareTitle ?? title} — ${SITE_NAME}`;
  const image = { url: "/opengraph-image", type: "image/png", ...OG_SIZE, alt: SITE_TITLE };
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: index ? undefined : { index: false, follow: true },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      url: path,
      title: ogTitle,
      description,
      ...(defaultImage ? { images: [image] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      ...(defaultImage ? { images: [image] } : {}),
    },
  };
}

/** Serialise structured data for a `<script type="application/ld+json">`. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
