import type { Metadata } from "next";
import HomeScreen from "@/components/screens/HomeScreen";
import { CATEGORIES } from "@/lib/dzikr";
import {
  CONTENT_SOURCE_URL,
  CREATOR,
  SITE_DESCRIPTION,
  SITE_LANG,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_TITLE,
  SITE_URL,
  absoluteUrl,
  jsonLd,
  pageMetadata,
} from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({ title: SITE_TAGLINE, description: SITE_DESCRIPTION, path: "/" }),
  title: { absolute: SITE_TITLE },
};

/** What the site is, who made it, and what it contains, for search engines. */
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: SITE_TITLE,
      description: SITE_DESCRIPTION,
      inLanguage: SITE_LANG,
      publisher: { "@id": `${SITE_URL}/#creator` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#creator`,
      name: CREATOR.name,
      url: CREATOR.url,
      sameAs: CREATOR.sameAs,
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      inLanguage: SITE_LANG,
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
      featureList: [
        ...CATEGORIES.map((c) => `${c.name} (${c.count} ${c.unit})`),
        "Tasbih digital",
        "Teks Arab, latin, dan terjemahan Indonesia",
        "Dapat dipasang sebagai aplikasi (PWA)",
      ],
      author: { "@id": `${SITE_URL}/#creator` },
      isBasedOn: CONTENT_SOURCE_URL,
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#bacaan`,
      name: "Bacaan dzikir dan doa",
      itemListElement: CATEGORIES.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        url: absoluteUrl(`/dzikir/${c.slug}`),
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(STRUCTURED_DATA) }} />
      <HomeScreen />
    </>
  );
}
