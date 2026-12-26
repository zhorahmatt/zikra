import type { IconName } from "@/components/ui/icon-data";

export type BadgeId =
  | "first-step"
  | "first-session"
  | "morning"
  | "evening"
  | "full-day"
  | "after-salah"
  | "streak-3"
  | "streak-7"
  | "streak-30"
  | "items-100"
  | "tasbih-round"
  | "taps-1000";

export interface BadgeDef {
  id: BadgeId;
  name: string;
  /** How to earn it — shown while locked and after. */
  desc: string;
  icon: IconName;
  tone: "brand" | "ember" | "dusk";
}

export const BADGES: BadgeDef[] = [
  { id: "first-step", name: "Langkah Pertama", desc: "Selesaikan dzikir pertamamu.", icon: "leaf", tone: "brand" },
  { id: "first-session", name: "Satu Sesi Penuh", desc: "Selesaikan satu sesi dari awal sampai akhir.", icon: "medal", tone: "brand" },
  { id: "morning", name: "Pembuka Hari", desc: "Selesaikan Dzikir Pagi.", icon: "sunrise", tone: "ember" },
  { id: "evening", name: "Penutup Hari", desc: "Selesaikan Dzikir Petang.", icon: "moon", tone: "dusk" },
  { id: "full-day", name: "Pagi & Petang", desc: "Selesaikan Dzikir Pagi dan Petang di hari yang sama.", icon: "sun", tone: "ember" },
  { id: "after-salah", name: "Selepas Shalat", desc: "Selesaikan Dzikir Setelah Shalat.", icon: "salah", tone: "brand" },
  { id: "streak-3", name: "3 Hari Istiqamah", desc: "Berdzikir 3 hari berturut-turut.", icon: "fire", tone: "ember" },
  { id: "streak-7", name: "Sepekan Istiqamah", desc: "Berdzikir 7 hari berturut-turut.", icon: "calendar", tone: "ember" },
  { id: "streak-30", name: "30 Hari Istiqamah", desc: "Berdzikir 30 hari berturut-turut.", icon: "crown", tone: "ember" },
  { id: "items-100", name: "100 Dzikir", desc: "Selesaikan total 100 dzikir dan doa.", icon: "cup", tone: "brand" },
  { id: "tasbih-round", name: "Satu Putaran", desc: "Selesaikan satu putaran penuh di Tasbih.", icon: "tasbih", tone: "dusk" },
  { id: "taps-1000", name: "1.000 Tasbih", desc: "Kumpulkan total 1.000 hitungan tasbih.", icon: "sparkles", tone: "dusk" },
];

export function getBadge(id: BadgeId): BadgeDef {
  return BADGES.find((b) => b.id === id)!;
}

/** Gentle tiers by total dzikir completed. Numbers are a reminder, not a score. */
export const LEVELS = [
  { name: "Pemula", min: 0 },
  { name: "Perintis", min: 20 },
  { name: "Rutin", min: 60 },
  { name: "Tekun", min: 150 },
  { name: "Istiqamah", min: 400 },
  { name: "Mudawamah", min: 1000 },
] as const;

export function getLevel(totalItems: number) {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i++) if (totalItems >= LEVELS[i].min) index = i;
  const current = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  const progress = next ? (totalItems - current.min) / (next.min - current.min) : 1;
  return { index, current, next, progress, remaining: next ? next.min - totalItems : 0 };
}
