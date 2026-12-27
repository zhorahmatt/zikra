"use client";

import { useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import BottomSheet from "@/components/ui/BottomSheet";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { usePageMotion } from "@/components/motion/usePageMotion";
import { BADGES, getLevel, type BadgeDef } from "@/lib/badges";
import { useNow } from "@/lib/clock";
import { selectStreak, useAppState } from "@/lib/store";
import { WEEKDAY_LETTERS, addDays, dateKey, weekOf } from "@/lib/time";

const WEEKS = 5;
const MILESTONES = [3, 7, 30];

function heatLevel(items: number, taps: number): 0 | 1 | 2 | 3 {
  const score = items + Math.floor(taps / 33);
  if (score <= 0) return 0;
  if (score < 5) return 1;
  if (score < 19) return 2;
  return 3;
}

export default function JourneyScreen() {
  const scope = useRef<HTMLElement>(null);
  usePageMotion(scope);

  const state = useAppState();
  const now = useNow();
  const today = now ? dateKey(now) : "";
  const streak = today ? selectStreak(state, today) : 0;
  const best = Math.max(state.totals.bestStreak, streak);
  const level = getLevel(state.totals.items);
  const [badge, setBadge] = useState<BadgeDef | null>(null);
  const [badgeOpen, setBadgeOpen] = useState(false);
  const showBadge = (next: BadgeDef) => {
    setBadge(next);
    setBadgeOpen(true);
  };

  const earned = BADGES.filter((b) => state.badges[b.id]).length;
  const nextMilestone = MILESTONES.find((m) => m > streak) ?? null;

  // Five Monday-first weeks ending with the current one.
  const days = today
    ? Array.from({ length: WEEKS * 7 }, (_, i) => addDays(weekOf(today)[0], i - (WEEKS - 1) * 7))
    : [];

  return (
    <main ref={scope} style={{ paddingBottom: "var(--tabbar-space)" }}>
      <ScreenHeader eyebrow="Perjalanan" title="Istiqamah, sedikit demi sedikit" />

      <div className="flex flex-col gap-4 px-4">
        {/* Streak */}
        <section
          className="card-fill overflow-hidden"
          data-accent="dawn"
          data-reveal="fade-up"
          data-reveal-delay="0.12"
          aria-labelledby="streak-title"
        >
          <div className="flex items-center gap-4 p-5">
            <Icon name="fire" size={64} className="text-[#ffc857]" />
            <div>
              <p className="font-display tabular text-[3.75rem] leading-[0.9]">{streak}</p>
              <h2 id="streak-title" className="mt-1.5 text-base font-semibold">
                hari berturut-turut
              </h2>
            </div>
            <div className="ml-auto text-right">
              <p className="text-[0.875rem] font-medium text-white/85">Terbaik</p>
              <p className="font-display tabular text-[1.75rem] leading-none">{best}</p>
            </div>
          </div>
          <p className="bg-black/15 px-5 py-3.5 text-[0.9375rem] leading-snug">
            {nextMilestone
              ? `${nextMilestone - streak} hari lagi menuju ${nextMilestone} hari istiqamah.`
              : "Masya Allah — kamu sudah melewati 30 hari istiqamah."}{" "}
            <span className="text-white/85">Satu dzikir atau 33 tasbih sudah menjaga harimu.</span>
          </p>
        </section>

        {/* Calendar */}
        <section className="card p-5" data-reveal="fade-up" aria-labelledby="calendar-title">
          <h2 id="calendar-title" className="section-title">
            5 pekan terakhir
          </h2>
          <div className="mt-4 grid grid-cols-7 gap-2" aria-hidden="true">
            {WEEKDAY_LETTERS.map((l, i) => (
              <span key={i} className="text-center text-xs font-medium text-ink-3">
                {l}
              </span>
            ))}
            {days.length > 0
              ? days.map((key) => {
                  const log = state.days[key];
                  return (
                    <span
                      key={key}
                      className="heat"
                      data-level={heatLevel(log?.items ?? 0, log?.taps ?? 0)}
                      data-today={key === today}
                      data-future={key > today}
                    />
                  );
                })
              : Array.from({ length: WEEKS * 7 }, (_, i) => <span key={i} className="heat" />)}
          </div>
          <p className="mt-4 flex items-center justify-end gap-1.5 text-xs font-medium text-ink-3" aria-hidden="true">
            Sedikit
            <span className="heat w-3.5" data-level="0" />
            <span className="heat w-3.5" data-level="1" />
            <span className="heat w-3.5" data-level="2" />
            <span className="heat w-3.5" data-level="3" />
            Banyak
          </p>
          <p className="sr-only-live">
            {Object.keys(state.days).length} hari tercatat. Streak saat ini {streak} hari.
          </p>
        </section>

        {/* Totals */}
        <section className="grid grid-cols-3 gap-3" data-reveal-group aria-label="Ringkasan">
          {[
            { value: state.totals.items, label: "bacaan", icon: "book" as const, accent: "sky" },
            { value: state.totals.taps, label: "tasbih", icon: "tasbih" as const, accent: "teal" },
            { value: state.totals.sessions, label: "sesi tuntas", icon: "check" as const, accent: "rose" },
          ].map((stat) => (
            <div key={stat.label} className="tile px-3 py-4" data-accent={stat.accent} data-reveal-item>
              <Icon name={stat.icon} size={24} className="text-brand" />
              <p className="font-display tabular mt-2 text-[1.625rem] leading-none text-ink">
                {stat.value.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 text-[0.8125rem] font-semibold text-ink-2">{stat.label}</p>
            </div>
          ))}
        </section>

        {/* Level */}
        <section className="card p-5" data-reveal="fade-up" aria-labelledby="level-title">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <p className="text-[0.8125rem] font-bold text-brand">Tingkat</p>
              <h2 id="level-title" className="font-display mt-0.5 text-[1.625rem] leading-none text-ink">
                {level.current.name}
              </h2>
            </div>
            {level.next ? <p className="text-[0.8125rem] font-medium text-ink-3">Berikutnya: {level.next.name}</p> : null}
          </div>
          <div className="bar mt-4" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress * 100)} aria-label="Progres tingkat">
            <span style={{ width: `${Math.max(3, level.progress * 100)}%` }} />
          </div>
          <p className="mt-3 text-[0.875rem] leading-relaxed text-ink-2">
            {level.next ? `${level.remaining} bacaan lagi. ` : ""}Angka hanyalah pengingat — yang utama tetap niat karena Allah.
          </p>
        </section>

        {/* Badges */}
        <section aria-labelledby="badges-title">
          <div className="flex items-baseline justify-between px-1 pb-4 pt-3">
            <h2 id="badges-title" className="section-title">
              Lencana
            </h2>
            <p className="tabular text-[0.875rem] font-semibold text-ink-3">
              {earned} dari {BADGES.length}
            </p>
          </div>
          <ul className="grid grid-cols-3 gap-x-3 gap-y-5" data-reveal-group>
            {BADGES.map((def) => {
              const unlocked = !!state.badges[def.id];
              return (
                <li key={def.id} data-reveal-item>
                  <button type="button" onClick={() => showBadge(def)} className="flex w-full flex-col items-center gap-3 text-center">
                    <span className="badge-medal w-[4.75rem]" data-tone={def.tone} data-locked={!unlocked}>
                      <Icon name={unlocked ? def.icon : "lock"} size={unlocked ? 38 : 30} />
                    </span>
                    <span className={`text-[0.8125rem] leading-tight ${unlocked ? "font-bold text-ink" : "font-medium text-ink-3"}`}>{def.name}</span>
                    <span className="sr-only-live">{unlocked ? "sudah diraih" : "belum diraih"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <BottomSheet open={badgeOpen} onClose={() => setBadgeOpen(false)} title={badge?.name ?? "Lencana"}>
        {badge ? <BadgeDetail badge={badge} unlockedAt={state.badges[badge.id]} /> : null}
      </BottomSheet>
    </main>
  );
}

function BadgeDetail({ badge, unlockedAt }: { badge: BadgeDef; unlockedAt?: string }) {
  const unlocked = !!unlockedAt;
  return (
    <div className="flex flex-col items-center pb-2 text-center">
      <span className="badge-medal w-28" data-tone={badge.tone} data-locked={!unlocked}>
        <Icon name={unlocked ? badge.icon : "lock"} size={unlocked ? 58 : 44} />
      </span>
      <p className="mt-5 max-w-[17rem] text-[0.9375rem] leading-relaxed text-ink-2">{badge.desc}</p>
      <p className={`chip mt-4 ${unlocked ? "chip-brand" : "chip-muted"}`}>
        {unlocked
          ? `Diraih ${new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(unlockedAt))}`
          : "Belum diraih"}
      </p>
    </div>
  );
}
