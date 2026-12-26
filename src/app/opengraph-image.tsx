import { shareCard } from "@/lib/og";
import { OG_SIZE, SITE_TITLE } from "@/lib/site";

export const alt = SITE_TITLE;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({
    eyebrow: "Gratis · tanpa akun",
    title: "Dzikir & Doa Harian",
    subtitle: "Dzikir pagi, petang, setelah shalat, dan doa pilihan dalam satu tempat.",
  });
}
