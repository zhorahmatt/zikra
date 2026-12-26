"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Icon, { type IconName } from "@/components/ui/Icon";
import BottomSheet from "@/components/ui/BottomSheet";
import ScreenHeader from "@/components/ui/ScreenHeader";
import Segmented from "@/components/ui/Segmented";
import Switch from "@/components/ui/Switch";
import { usePageMotion } from "@/components/motion/usePageMotion";
import { haptic, playTick } from "@/lib/sound";
import { resetAllData, updateSettings, useAppState } from "@/lib/store";
import { useTheme, type ThemeMode } from "@/lib/theme";

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: "system", label: "Sistem" },
  { value: "light", label: "Terang" },
  { value: "dark", label: "Gelap" },
];

export default function SettingsScreen() {
  const scope = useRef<HTMLElement>(null);
  usePageMotion(scope);

  const { settings } = useAppState();
  const { mode, setMode } = useTheme();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <main ref={scope} style={{ paddingBottom: "var(--tabbar-space)" }}>
      <ScreenHeader eyebrow="Pengaturan" title="Atur sesuai nyamanmu" />

      <div className="flex flex-col gap-4 px-4">
        <Group title="Tampilan" delay={0.12}>
          <div className="p-4">
            <p className="mb-3 text-sm font-bold text-ink">Tema</p>
            <Segmented value={mode} options={THEME_OPTIONS} onChange={setMode} label="Tema" />
          </div>
          <div className="border-t border-line p-4">
            <label htmlFor="arabic-size-global" className="flex items-center justify-between text-sm font-bold text-ink">
              Ukuran teks Arab
              <span className="tabular text-ink-3">{Math.round(settings.arabicScale * 100)}%</span>
            </label>
            <input
              id="arabic-size-global"
              type="range"
              className="slider"
              min={0.8}
              max={1.6}
              step={0.05}
              value={settings.arabicScale}
              onChange={(e) => updateSettings({ arabicScale: Number(e.target.value) })}
            />
            <p
              className="arabic-text rounded-2xl bg-sunken px-4 py-1"
              lang="ar"
              style={{ textAlign: "center", ["--arabic-scale" as string]: settings.arabicScale }}
            >
              سُبْحَانَ اللَّهِ وَبِحَمْدِهِ
            </p>
          </div>
        </Group>

        <Group title="Bacaan">
          <Row icon="text" label="Tampilkan latin" hint="Cara baca dalam huruf latin">
            <Switch checked={settings.showLatin} onChange={(v) => updateSettings({ showLatin: v })} label="Tampilkan latin" />
          </Row>
          <Row icon="translation" label="Tampilkan terjemahan" hint="Arti dalam bahasa Indonesia">
            <Switch checked={settings.showTranslation} onChange={(v) => updateSettings({ showTranslation: v })} label="Tampilkan terjemahan" />
          </Row>
        </Group>

        <Group title="Suara & getar">
          <Row icon="volume" label="Suara selesai" hint="“Alhamdulillah” saat dzikir tuntas">
            <Switch checked={settings.sound} onChange={(v) => updateSettings({ sound: v })} label="Suara selesai" />
          </Row>
          <Row icon="tasbih" label="Bunyi ketukan" hint="Bunyi butir tasbih di setiap hitungan">
            <Switch
              checked={settings.tapSound}
              onChange={(v) => {
                updateSettings({ tapSound: v });
                if (v) playTick();
              }}
              label="Bunyi ketukan"
            />
          </Row>
          <Row icon="vibration" label="Getaran" hint="Getar halus di perangkat yang mendukung">
            <Switch
              checked={settings.haptics}
              onChange={(v) => {
                updateSettings({ haptics: v });
                if (v) haptic(12);
              }}
              label="Getaran"
            />
          </Row>
        </Group>

        <Group title="Lainnya">
          <Row icon="translation" label="Bahasa" hint="Bahasa lain segera hadir">
            <span className="chip chip-muted">Indonesia</span>
          </Row>
          <Link href="/credits" className="flex items-center gap-3.5 border-t border-line p-4">
            <RowIcon name="info" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-ink">Tentang Dzkrr</span>
              <span className="block text-xs text-ink-3">Sumber data dan kredit</span>
            </span>
            <Icon name="chevron-right" size={20} className="text-ink-3" />
          </Link>
          <button type="button" onClick={() => setConfirmOpen(true)} className="flex w-full items-center gap-3.5 border-t border-line p-4 text-left">
            <RowIcon name="trash" tone="ember" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-ink">Hapus semua progres</span>
              <span className="block text-xs text-ink-3">Streak, lencana, dan tanda selesai</span>
            </span>
            <Icon name="chevron-right" size={20} className="text-ink-3" />
          </button>
        </Group>

        <p className="px-2 pb-2 pt-1 text-center text-xs leading-relaxed text-ink-3">
          Semua datamu tersimpan di perangkat ini saja. Tidak ada akun, tidak ada yang dikirim ke server.
        </p>
      </div>

      <BottomSheet open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Hapus semua progres?">
        <p className="text-[0.9375rem] leading-relaxed text-ink-2">
          Streak, lencana, hitungan tasbih, dan semua tanda selesai akan dihapus dari perangkat ini. Tindakan ini tidak bisa dibatalkan.
          Pengaturan tampilanmu tetap tersimpan.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button type="button" className="btn btn-ghost" onClick={() => setConfirmOpen(false)}>
            Batal
          </button>
          <button
            type="button"
            className="btn"
            style={{ background: "var(--ember)", color: "var(--card)" }}
            onClick={() => {
              resetAllData();
              setConfirmOpen(false);
            }}
          >
            Ya, hapus
          </button>
        </div>
      </BottomSheet>
    </main>
  );
}

function Group({ title, children, delay }: { title: string; children: ReactNode; delay?: number }) {
  return (
    <section data-reveal="fade-up" data-reveal-delay={delay}>
      <h2 className="eyebrow px-1 pb-2.5 pt-1">{title}</h2>
      <div className="card overflow-hidden [&>*:first-child]:border-t-0">{children}</div>
    </section>
  );
}

function RowIcon({ name, tone = "brand" }: { name: IconName; tone?: "brand" | "ember" }) {
  return (
    <span
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
        tone === "ember" ? "bg-ember-soft text-ember" : "bg-brand-soft text-brand"
      }`}
    >
      <Icon name={name} size={22} />
    </span>
  );
}

function Row({ icon, label, hint, children }: { icon: IconName; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3.5 border-t border-line p-4">
      <RowIcon name={icon} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-ink">{label}</p>
        {hint ? <p className="text-xs text-ink-3">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}
