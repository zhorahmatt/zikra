import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import PrayerScreen from "@/components/screens/PrayerScreen";

export const metadata: Metadata = pageMetadata({
  title: "Jadwal Sholat Hari Ini Sesuai Lokasi",
  shareTitle: "Jadwal Sholat",
  description:
    "Jadwal sholat hari ini untuk kotamu: imsak, Subuh, terbit, Dzuhur, Ashar, Maghrib, dan Isya dengan kriteria Kemenag RI. Lokasimu tidak dikirim ke server.",
  path: "/jadwal-sholat",
});

export default function PrayerPage() {
  return <PrayerScreen />;
}
