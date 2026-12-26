import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CATEGORIES, getCategory, getItemsBySlug, type Category, type DzikrItem } from "@/lib/dzikr";
import ReadingScreen from "@/components/screens/ReadingScreen";
import { CONTENT_SOURCE_URL, SITE_LANG, SITE_URL, absoluteUrl, jsonLd, pageMetadata } from "@/lib/site";

type PageProps = {
  params: Promise<{ type: string }>;
};

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ type: c.slug }));
}

function describe(cat: Category): string {
  return `${cat.name} lengkap: ${cat.count} ${cat.unit} dengan teks Arab, latin, dan terjemahan Indonesia. ${cat.blurb} Baca dan hitung langsung di Dzkrr, gratis tanpa akun.`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { type } = await params;
  const cat = getCategory(type);
  if (!cat) return {};
  return pageMetadata({
    title: `${cat.name}: Teks Arab, Latin & Terjemahan`,
    shareTitle: cat.name,
    description: describe(cat),
    path: `/dzikir/${cat.slug}`,
    // This route has its own opengraph-image with the category name on it.
    defaultImage: false,
  });
}

/** Breadcrumb plus the list of readings on the page, each linked to its card. */
function structuredData(cat: Category, items: DzikrItem[]) {
  const url = absoluteUrl(`/dzikir/${cat.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: cat.name, item: url },
        ],
      },
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: cat.name,
        alternateName: cat.arabic,
        description: describe(cat),
        inLanguage: SITE_LANG,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        isBasedOn: CONTENT_SOURCE_URL,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: items.length,
          itemListElement: items.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.title,
            url: `${url}#dzikr-${i}`,
          })),
        },
      },
    ],
  };
}

export default async function DzikrPage({ params }: PageProps) {
  const { type } = await params;
  const items = getItemsBySlug(type);
  const cat = getCategory(type);
  if (!items || !cat) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData(cat, items)) }} />
      <ReadingScreen slug={type} items={items} />
    </>
  );
}
