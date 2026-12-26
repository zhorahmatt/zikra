import { shareCard } from "@/lib/og";
import { CATEGORIES, getCategory } from "@/lib/dzikr";
import { OG_SIZE, SITE_TAGLINE } from "@/lib/site";

export const alt = "Bacaan dzikir dan doa di Dzkrr";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ type: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const cat = getCategory(type);
  if (!cat) {
    return shareCard({ eyebrow: "Dzkrr", title: SITE_TAGLINE, subtitle: "Bacaan dzikir dan doa harian." });
  }
  return shareCard({
    eyebrow: `${cat.count} ${cat.unit}`,
    title: cat.name,
    subtitle: cat.blurb,
  });
}
