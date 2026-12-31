"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "@/components/ui/Icon";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Beranda", icon: "home" },
  { href: "/jadwal-sholat", label: "Jadwal", icon: "salah" },
  { href: "/tasbih", label: "Tasbih", icon: "tasbih" },
  { href: "/perjalanan", label: "Perjalanan", icon: "journey" },
  { href: "/pengaturan", label: "Pengaturan", icon: "settings" },
];

/** Floating pill navigation. Only shown on the five top-level screens. */
export default function TabBar() {
  const pathname = usePathname();
  const active = TABS.findIndex((t) => t.href === pathname);
  if (active === -1) return null;

  return (
    <div className="tabbar-wrap">
      <nav className="tabbar" aria-label="Navigasi utama">
        <span className="tabbar-pill" style={{ transform: `translateX(${active * 100}%)` }} aria-hidden="true" />
        {TABS.map((tab, i) => (
          <Link key={tab.href} href={tab.href} className="tab" aria-current={i === active ? "page" : undefined}>
            <Icon name={tab.icon} size={24} />
            <span>{tab.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
