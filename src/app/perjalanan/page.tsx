import type { Metadata } from "next";
import JourneyScreen from "@/components/screens/JourneyScreen";

export const metadata: Metadata = {
  title: "Perjalanan — Dzkrr",
  description: "Lihat streak, kalender dzikir, dan lencana yang sudah kamu raih.",
};

export default function JourneyPage() {
  return <JourneyScreen />;
}
