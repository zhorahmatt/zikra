"use client";

import Icon from "@/components/ui/Icon";
import { useTheme } from "@/lib/theme";

export default function ThemeToggle({ glass = false }: { glass?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`icon-btn ${glass ? "icon-btn-glass" : ""}`}
      aria-label={theme === "light" ? "Ganti ke mode gelap" : "Ganti ke mode terang"}
    >
      <Icon name={theme === "light" ? "moon" : "sun"} size={22} />
    </button>
  );
}
