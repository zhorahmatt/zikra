import type { Metadata } from "next";
import TasbihScreen from "@/components/screens/TasbihScreen";

export const metadata: Metadata = {
  title: "Tasbih Digital — Dzkrr",
  description: "Penghitung dzikir sederhana: ketuk, hitung, dan jaga istiqamahmu.",
};

export default function TasbihPage() {
  return <TasbihScreen />;
}
