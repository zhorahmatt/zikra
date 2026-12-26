import type { Metadata } from "next";
import SettingsScreen from "@/components/screens/SettingsScreen";

export const metadata: Metadata = {
  title: "Pengaturan — Dzkrr",
  description: "Atur tema, ukuran teks Arab, suara, dan getaran.",
};

export default function SettingsPage() {
  return <SettingsScreen />;
}
