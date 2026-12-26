import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import SettingsScreen from "@/components/screens/SettingsScreen";

export const metadata: Metadata = pageMetadata({
  title: "Pengaturan",
  description: "Atur tema, ukuran teks Arab, suara, dan getaran.",
  path: "/pengaturan",
  index: false,
});

export default function SettingsPage() {
  return <SettingsScreen />;
}
