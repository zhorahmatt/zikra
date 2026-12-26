import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import JourneyScreen from "@/components/screens/JourneyScreen";

export const metadata: Metadata = pageMetadata({
  title: "Perjalanan",
  description: "Lihat streak, kalender dzikir, dan lencana yang sudah kamu raih.",
  path: "/perjalanan",
  index: false,
});

export default function JourneyPage() {
  return <JourneyScreen />;
}
