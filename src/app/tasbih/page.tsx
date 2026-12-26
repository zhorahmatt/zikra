import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import TasbihScreen from "@/components/screens/TasbihScreen";

export const metadata: Metadata = pageMetadata({
  title: "Tasbih Digital Online: Penghitung Dzikir",
  shareTitle: "Tasbih Digital",
  description:
    "Tasbih digital gratis untuk menghitung dzikir: Subhanallah, Alhamdulillah, Allahu Akbar, dan lainnya, dengan target 33, 99, 100, atau bebas. Tanpa akun, langsung di browser.",
  path: "/tasbih",
});

export default function TasbihPage() {
  return <TasbihScreen />;
}
