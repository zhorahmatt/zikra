"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import ProgressRing from "@/components/ui/ProgressRing";
import ThemeToggle from "@/components/ui/ThemeToggle";
import SplitText from "@/components/motion/SplitText";
import DayArc from "@/components/home/DayArc";
import PrayerCard from "@/components/prayer/PrayerCard";
import { usePageMotion } from "@/components/motion/usePageMotion";
import { CATEGORIES, type Category } from "@/lib/dzikr";
import { useNow } from "@/lib/clock";
import { isActiveDay, selectProgress, selectStreak, useAppState, type AppState } from "@/lib/store";
import { WEEKDAY_LETTERS, WEEKDAY_NAMES, dateKey, formatGregorian, formatHijri, getDayPhase, skyPosition, weekOf } from "@/lib/time";

const ROUTINES = CATEGORIES.filter((c) => c.kind === "routine");
const COLLECTIONS = CATEGORIES.filter((c) => c.kind === "collection");

/** One verse a day, rotating. Translations follow the Kemenag rendering. */
const VERSES = [
  { text: "Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.", source: "QS. Ar-Ra’d: 28" },
  { text: "Maka ingatlah kepada-Ku, Aku pun akan ingat kepadamu.", source: "QS. Al-Baqarah: 152" },
  { text: "Wahai orang-orang yang beriman, ingatlah Allah dengan zikir sebanyak-banyaknya.", source: "QS. Al-Ahzab: 41" },
  { text: "Dan bertasbihlah kepada-Nya pada waktu pagi dan petang.", source: "QS. Al-Ahzab: 42" },
];

const PHASE_COPY = {
  morning: "Waktunya dzikir pagi. Awali harimu dengan mengingat Allah.",
  evening: "Waktunya dzikir petang. Tutup harimu dengan mengingat Allah.",
} as const;

function doneCount(state: AppState, cat: Category, today: string): number {
  return Math.min(cat.count, selectProgress(state, cat.slug, today).done.length);
}

export default function HomeScreen() {
  const scope = useRef<HTMLElement>(null);
  usePageMotion(scope);

  const state = useAppState();
  const now = useNow();
  const today = now ? dateKey(now) : "";
  const phase = now ? getDayPhase(now) : null;
  const sky = now ? skyPosition(now) : null;
  const streak = today ? selectStreak(state, today) : 0;

  const featured = ROUTINES.find((c) => c.timeHint === (phase ?? "morning"))!;
  const others = ROUTINES.filter((c) => c.slug !== featured.slug);
  const featuredDone = doneCount(state, featured, today);
  const featuredComplete = featuredDone >= featured.count;
  const routinesComplete = ROUTINES.filter((c) => doneCount(state, c, today) >= c.count).length;

  const week = today ? weekOf(today) : null;
  const verse = VERSES[(now ? Math.floor(now.getTime() / 86_400_000) : 0) % VERSES.length];
  const tasbih = state.tasbih;

  return (
    <main ref={scope} style={{ paddingBottom: "var(--tabbar-space)" }}>
      {/* ── Hero: where you are in the day ─────────────────────────────── */}
      <section className="hero" data-phase={phase ?? undefined}>
        <div className="hero-media" data-parallax="0.14">
          <Image
            src="/mosque-bg.png"
            alt=""
            fill
            priority
            quality={75}
            sizes="(max-width: 520px) 100vw, 520px"
            className="object-cover object-[50%_32%]"
          />
        </div>
        <div className="hero-tint" />

        <div className="flex items-center justify-between gap-3 px-5 pt-[calc(0.875rem+env(safe-area-inset-top,0px))]">
          <div className="flex items-center gap-2.5">
            <Image src="/flower.svg" alt="" width={30} height={30} className="brightness-0 invert" />
            <span className="font-display text-[1.375rem] leading-none">Dzkrr</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/perjalanan"
              className="icon-btn icon-btn-glass w-auto gap-1.5 px-3.5 text-sm font-bold"
              aria-label={streak > 0 ? `${streak} hari berturut-turut. Lihat perjalanan` : "Lihat perjalanan"}
            >
              <Icon name="fire" size={20} className={streak > 0 ? "text-[#ffc857]" : "opacity-70"} />
              <span className="tabular">{streak}</span>
            </Link>
            <ThemeToggle glass />
          </div>
        </div>

        <div className="px-6 pt-5">
          <DayArc body={sky?.body ?? "sun"} t={sky?.t ?? null} />
        </div>

        <div className="px-6 pb-[5.25rem] pt-3">
          <p className="text-[0.875rem] font-medium text-white/85" data-reveal="fade" data-reveal-delay="0.25">
            {now ? (
              <>
                {formatGregorian(now)}
                {formatHijri(now) ? <span className="text-white/70"> · {formatHijri(now)}</span> : null}
              </>
            ) : (
              <span aria-hidden="true">&nbsp;</span>
            )}
          </p>
          <SplitText
            as="h1"
            text="Assalamu’alaikum"
            delay={0.3}
            className="font-display mt-1 block text-[clamp(1.75rem,8.6vw,2.5rem)] leading-[1.1]"
          />
          <p className="mt-2 max-w-[19rem] text-base leading-snug text-white/90" data-reveal="fade-up" data-reveal-delay="0.5">
            {phase ? PHASE_COPY[phase] : "Jadikan mengingat Allah bagian dari keseharianmu."}
          </p>
        </div>
      </section>

      <div className="relative z-10 -mt-14 flex flex-col gap-4 px-4">
        {/* ── Now: the session that matches the time of day ─────────────── */}
        <section
          className="card p-5"
          data-accent={featured.accent}
          data-reveal="fade-up"
          data-reveal-delay="0.6"
          aria-labelledby="now-title"
        >
          <div className="flex items-center gap-4">
            <span className="emblem h-14 w-14">
              <Icon name={featured.icon} size={30} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[0.8125rem] font-bold text-brand">
                {featuredComplete ? "Selesai hari ini" : phase ? "Sekarang" : "Hari ini"}
              </p>
              <h2 id="now-title" className="font-display text-[1.625rem] leading-tight text-ink">
                {featured.name}
              </h2>
            </div>
            <ProgressRing value={featuredDone / featured.count} size={60} stroke={6}>
              {featuredComplete ? (
                <Icon name="check" size={28} className="text-brand" />
              ) : (
                <span className="tabular text-[0.875rem] font-bold text-ink">
                  {featuredDone}
                  <span className="font-medium text-ink-3">/{featured.count}</span>
                </span>
              )}
            </ProgressRing>
          </div>
          <p className="mt-3 text-[0.9375rem] leading-snug text-ink-2">{featured.blurb}</p>

          <Link
            href={`/dzikir/${featured.slug}`}
            className={`btn mt-4 w-full ${featuredComplete ? "btn-ghost" : "btn-primary"}`}
          >
            {featuredComplete
              ? "Baca lagi"
              : featuredDone > 0
                ? `Lanjutkan · ${featuredDone} dari ${featured.count}`
                : `Mulai ${featured.name.toLowerCase()}`}
            <Icon name="arrow-right" size={20} className="btn-arrow" />
          </Link>
        </section>

        {/* ── Next prayer ───────────────────────────────────────────────── */}
        <PrayerCard />

        {/* ── This week + streak ─────────────────────────────────────────── */}
        <section className="card p-5" data-reveal="fade-up" aria-labelledby="week-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="week-title" className="section-title">
              Pekan ini
            </h2>
            <Link href="/perjalanan" className="chip chip-ember">
              <Icon name="fire" size={16} />
              {streak > 0 ? `${streak} hari berturut-turut` : "Mulai hari ini"}
            </Link>
          </div>

          <ol className="mt-4 grid grid-cols-7 gap-1.5">
            {WEEKDAY_LETTERS.map((letter, i) => {
              const key = week?.[i];
              const isToday = !!key && key === today;
              const active = !!key && isActiveDay(state.days[key]);
              const future = !!key && key > today;
              return (
                <li key={i} className="flex flex-col items-center gap-2">
                  <span className={`text-xs ${isToday ? "font-bold text-ink" : "font-medium text-ink-3"}`} aria-hidden="true">
                    {letter}
                  </span>
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-[38%] transition-colors duration-500 ${
                      active ? "bg-brand text-on-brand" : isToday ? "border-[2.5px] border-ink bg-card" : "bg-sunken"
                    } ${future ? "opacity-50" : ""}`}
                  >
                    {active ? <Icon name="check-line" size={18} /> : null}
                    <span className="sr-only-live">
                      {WEEKDAY_NAMES[i]}: {active ? "sudah berdzikir" : isToday ? "hari ini, belum berdzikir" : future ? "belum tiba" : "terlewat"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="mt-5 flex items-center gap-3">
            <div className="bar flex-1" role="progressbar" aria-valuemin={0} aria-valuemax={ROUTINES.length} aria-valuenow={routinesComplete} aria-label="Amalan harian selesai">
              <span style={{ width: `${(routinesComplete / ROUTINES.length) * 100}%` }} />
            </div>
            <span className="tabular text-[0.875rem] font-semibold text-ink-2">
              {routinesComplete}/{ROUTINES.length} amalan hari ini
            </span>
          </div>
        </section>

        {/* ── The day's other routines ───────────────────────────────────── */}
        <section aria-labelledby="routines-title">
          <h2 id="routines-title" className="section-title px-1 pb-3 pt-3">
            Amalan lainnya
          </h2>
          <div className="grid grid-cols-2 gap-3" data-reveal-group>
            {others.map((cat) => (
              <CategoryTile key={cat.slug} cat={cat} done={doneCount(state, cat, today)} />
            ))}
          </div>
        </section>

        {/* ── Dua collections ────────────────────────────────────────────── */}
        <section aria-labelledby="collections-title">
          <h2 id="collections-title" className="section-title px-1 pb-3 pt-3">
            Koleksi doa
          </h2>
          <div className="grid grid-cols-2 gap-3" data-reveal-group>
            {COLLECTIONS.map((cat) => (
              <CategoryTile key={cat.slug} cat={cat} done={doneCount(state, cat, today)} />
            ))}
          </div>
        </section>

        {/* ── Tasbih shortcut ────────────────────────────────────────────── */}
        <Link href="/tasbih" className="card pressable mt-2 flex items-center gap-4 p-4" data-accent="teal" data-reveal="fade-up">
          <ProgressRing value={tasbih.target > 0 ? tasbih.count / tasbih.target : 0} size={56} stroke={6}>
            <span className="tabular text-sm font-bold text-ink">{tasbih.count}</span>
          </ProgressRing>
          <span className="min-w-0 flex-1">
            <span className="block text-[1.0625rem] font-bold text-ink">Tasbih digital</span>
            <span className="block text-[0.875rem] text-ink-3">
              {tasbih.count > 0
                ? `Lanjutkan hitunganmu${tasbih.target > 0 ? ` · target ${tasbih.target}` : ""}`
                : "Ketuk untuk berdzikir, kapan saja"}
            </span>
          </span>
          <Icon name="chevron-right" size={20} className="text-ink-3" />
        </Link>

        {/* ── Verse of the day ───────────────────────────────────────────── */}
        <figure className="card-night px-6 py-7" data-reveal="fade-up">
          <blockquote className="font-reading text-[1.3125rem] font-medium leading-snug">“{verse.text}”</blockquote>
          <figcaption className="mt-3 text-[0.875rem] font-semibold text-[#ffc857]">{verse.source}</figcaption>
        </figure>

        <section aria-labelledby="about-title" className="px-1 pb-2 pt-3">
          <h2 id="about-title" className="section-title">
            Tentang Dzkrr
          </h2>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">
            Dzkrr adalah aplikasi web gratis untuk membaca dzikir pagi, dzikir petang, dzikir setelah shalat, dan
            doa harian, lengkap dengan teks Arab, latin, dan terjemahan Indonesia. Tanpa akun: progresmu tersimpan
            di perangkat ini saja.{" "}
            <Link href="/credits" className="font-bold text-brand underline-offset-4 hover:underline">
              Pembuat &amp; sumber bacaan
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}

function CategoryTile({ cat, done }: { cat: Category; done: number }) {
  const complete = done >= cat.count;
  return (
    <Link href={`/dzikir/${cat.slug}`} className="tile pressable flex flex-col p-4" data-accent={cat.accent} data-reveal-item>
      <span className="flex items-start justify-between">
        <span className="emblem h-12 w-12">
          <Icon name={cat.icon} size={26} />
        </span>
        {complete ? <Icon name="check" size={26} className="text-brand" label="Selesai" /> : null}
      </span>
      <span className="font-display mt-3.5 block text-[1.1875rem] leading-tight text-ink">{cat.name}</span>
      <span className="arabic-inline block text-right text-base text-brand" lang="ar">
        {cat.arabic}
      </span>
      <span className="mt-auto block pt-3">
        <span className="bar block">
          <span style={{ width: `${(done / cat.count) * 100}%` }} />
        </span>
        <span className="tabular mt-2 block text-[0.8125rem] font-semibold text-ink-2">
          {done > 0 ? `${done}/${cat.count} ${cat.unit}` : `${cat.count} ${cat.unit}`}
        </span>
      </span>
    </Link>
  );
}
