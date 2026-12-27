"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import BottomSheet from "@/components/ui/BottomSheet";
import Switch from "@/components/ui/Switch";
import Segmented from "@/components/ui/Segmented";
import { announceBadges } from "@/components/ui/BadgeToast";
import DzikrCard from "@/components/reader/DzikrCard";
import CounterDock from "@/components/reader/CounterDock";
import CompletionOverlay from "@/components/reader/CompletionOverlay";
import ShareActions from "@/components/ui/ShareActions";
import { scrollPageTo, useLenis } from "@/components/motion/MotionProvider";
import { usePageMotion } from "@/components/motion/usePageMotion";
import { getCategory, getRepeatCount, type DzikrItem } from "@/lib/dzikr";
import type { BadgeId } from "@/lib/badges";
import { useNow } from "@/lib/clock";
import { celebrateSession } from "@/lib/celebrate";
import { haptic, playItemDone, playSessionDone, playTick } from "@/lib/sound";
import { recordRead, resetCategory, selectProgress, updateSettings, useAppState, useHydrated } from "@/lib/store";
import { dateKey } from "@/lib/time";

const SPEEDS = [
  { value: 1, label: "Lambat" },
  { value: 2, label: "Sedang" },
  { value: 3, label: "Cepat" },
];

export default function ReadingScreen({ slug, items }: { slug: string; items: DzikrItem[] }) {
  const cat = getCategory(slug);
  const title = cat?.name ?? "Dzikir";

  const scope = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const countBtnRef = useRef<HTMLButtonElement>(null);
  const advanceTimer = useRef<number | null>(null);
  const getLenis = useLenis();
  usePageMotion(scope);

  const state = useAppState();
  const hydrated = useHydrated();
  const now = useNow();
  const today = now ? dateKey(now) : "";
  const progress = selectProgress(state, slug, today);
  const { settings } = state;

  const targets = useMemo(() => items.map((item) => getRepeatCount(item.notes)), [items]);
  const doneSet = useMemo(() => new Set(progress.done), [progress.done]);
  const doneTotal = Math.min(items.length, doneSet.size);
  const allDone = doneTotal >= items.length;

  const [active, setActive] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fawaidIndex, setFawaidIndex] = useState<number | null>(null);
  const [fawaidOpen, setFawaidOpen] = useState(false);
  const showFawaid = useCallback((index: number) => {
    setFawaidIndex(index);
    setFawaidOpen(true);
  }, []);
  const [confirmReset, setConfirmReset] = useState(false);
  const [completion, setCompletion] = useState<{ streak: number; badges: BadgeId[] } | null>(null);
  const [autoScroll, setAutoScroll] = useState(false);
  const [speed, setSpeed] = useState(1);

  /* ── Scrolling helpers ─────────────────────────────────────────────── */

  const scrollToCard = useCallback(
    (index: number, immediate = false) => {
      const el = document.getElementById(`dzikr-${index}`);
      if (!el) return;
      const offset = (headerRef.current?.offsetHeight ?? 96) + 14;
      scrollPageTo(getLenis(), el.getBoundingClientRect().top + window.scrollY - offset, immediate);
    },
    [getLenis]
  );

  // Which card is "in focus": the one crossing a band in the upper-middle of the screen.
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const visible = new Set<number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const i = Number((entry.target as HTMLElement).dataset.index);
          if (entry.isIntersecting) visible.add(i);
          else visible.delete(i);
        }
        if (visible.size > 0) setActive(Math.min(...visible));
      },
      { rootMargin: "-28% 0px -56% 0px" }
    );
    root.querySelectorAll("[data-index]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items.length]);

  // Pick up where the reader left off.
  const resumed = useRef(false);
  useEffect(() => {
    if (!hydrated || !today || resumed.current) return;
    resumed.current = true;
    const firstOpen = items.findIndex((_, i) => !doneSet.has(i));
    if (firstOpen > 0) requestAnimationFrame(() => scrollToCard(firstOpen, true));
  }, [hydrated, today, items, doneSet, scrollToCard]);

  useEffect(
    () => () => {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    },
    []
  );

  /* ── Counting ──────────────────────────────────────────────────────── */

  const nextOpenAfter = useCallback(
    (from: number, done: Set<number>) => {
      for (let i = from + 1; i < items.length; i++) if (!done.has(i)) return i;
      for (let i = 0; i < from; i++) if (!done.has(i)) return i;
      return -1;
    },
    [items.length]
  );

  const handleCount = useCallback(
    (index: number) => {
      if (doneSet.has(index)) {
        const next = nextOpenAfter(index, doneSet);
        if (next !== -1) scrollToCard(next);
        else if (index < items.length - 1) scrollToCard(index + 1);
        return;
      }

      const result = recordRead(slug, index, targets[index], items.length);
      haptic(result.itemDone ? [12, 45, 18] : 8);
      playTick(result.itemDone);

      if (!result.itemDone) return;

      if (result.sessionDone) {
        playSessionDone();
        celebrateSession();
        setAutoScroll(false);
        setCompletion({ streak: result.streak, badges: result.newBadges });
        return;
      }

      playItemDone();
      announceBadges(result.newBadges);
      const done = new Set(doneSet).add(index);
      const next = nextOpenAfter(index, done);
      if (next !== -1) {
        if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
        advanceTimer.current = window.setTimeout(() => scrollToCard(next), 650);
      }
    },
    [doneSet, items.length, nextOpenAfter, scrollToCard, slug, targets]
  );

  const handleReset = () => {
    resetCategory(slug);
    setConfirmReset(false);
    setSettingsOpen(false);
    setAutoScroll(false);
    scrollPageTo(getLenis(), 0);
  };

  /* ── Auto-scroll ───────────────────────────────────────────────────── */

  useEffect(() => {
    if (!autoScroll) return;
    let frame = 0;
    let carry = 0;
    const tick = () => {
      carry += speed * 0.45;
      const step = Math.floor(carry);
      if (step > 0) {
        carry -= step;
        window.scrollBy(0, step);
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        setAutoScroll(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // Any deliberate scroll hands control back to the reader.
    const stop = () => setAutoScroll(false);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, [autoScroll, speed]);

  const activeItem = items[active];
  const fawaidItem = fawaidIndex !== null ? items[fawaidIndex] : null;

  return (
    <div ref={scope} data-accent={cat?.accent} style={{ "--arabic-scale": settings.arabicScale } as CSSProperties}>
      {/* ── Header ────────────────────────────────────────────────────── */}
      <header
        ref={headerRef}
        className="reader-header sticky top-0 z-30 px-4 pb-3.5 pt-[calc(0.625rem+env(safe-area-inset-top,0px))]"
      >
        <div className="flex items-center gap-3">
          <Link href="/" className="icon-btn icon-btn-glass" aria-label="Kembali ke beranda">
            <Icon name="arrow-left" size={20} />
          </Link>
          <div className="min-w-0 flex-1 text-center">
            <h1 className="font-display truncate text-[1.1875rem] leading-tight">{title}</h1>
            <p className="tabular text-[0.8125rem] font-medium text-white/85">
              {allDone ? "Selesai — alhamdulillah" : `${doneTotal} dari ${items.length} selesai`}
            </p>
          </div>
          <button type="button" className="icon-btn icon-btn-glass" onClick={() => setSettingsOpen(true)} aria-label="Pengaturan bacaan">
            <Icon name="tuning" size={22} />
          </button>
        </div>
        <div
          className="segments mt-3"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={items.length}
          aria-valuenow={doneTotal}
          aria-label={`Progres ${title}`}
        >
          {items.map((_, i) => (
            <span key={i} data-state={doneSet.has(i) ? "done" : i === active ? "active" : "todo"} />
          ))}
        </div>
      </header>

      {/* ── Cards ─────────────────────────────────────────────────────── */}
      <main className="flex flex-col gap-4 px-4 pb-[max(12rem,52dvh)] pt-6">
        {cat ? (
          <div className="px-1 pb-1" data-reveal="fade">
            <p className="arabic-inline text-right text-[1.75rem] text-brand" lang="ar">
              {cat.arabic}
            </p>
            <p className="mt-1 text-[0.875rem] leading-relaxed text-ink-2">
              {cat.name} berisi {items.length} {cat.unit} dengan teks Arab, latin, dan terjemahan Indonesia. {cat.blurb}{" "}
              {cat.kind === "routine" ? "Tandanya kembali kosong setiap hari." : "Progresmu tersimpan sampai kamu mengulanginya."}
            </p>
          </div>
        ) : null}

        {items.map((item, index) => (
          <DzikrCard
            key={index}
            item={item}
            index={index}
            active={index === active}
            done={doneSet.has(index)}
            count={progress.counts[index] ?? 0}
            target={targets[index]}
            showLatin={settings.showLatin}
            showTranslation={settings.showTranslation}
            onCount={handleCount}
            onFawaid={showFawaid}
          />
        ))}

        {allDone ? (
          <section className="card px-6 py-8 text-center">
            <span className="emblem mx-auto h-16 w-16">
              <Icon name="check-line" size={34} />
            </span>
            <h2 className="font-display mt-4 text-[1.625rem] text-ink">Alhamdulillah</h2>
            <p className="mx-auto mt-1.5 max-w-[17rem] text-[0.9375rem] leading-relaxed text-ink-2">
              Kamu telah menuntaskan {title}
              {cat?.kind === "routine" ? " hari ini" : ""}.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Link href="/" className="btn btn-primary w-full">
                Kembali ke beranda
              </Link>
              <button type="button" className="btn btn-ghost w-full" onClick={handleReset}>
                <Icon name="restart" size={20} />
                Baca lagi dari awal
              </button>
            </div>
            <div className="mt-5 border-t border-line pt-5">
              <ShareActions title={title} path={`/dzikir/${slug}`} />
            </div>
          </section>
        ) : null}
      </main>

      {/* ── Thumb-zone counter ────────────────────────────────────────── */}
      {activeItem ? (
        <CounterDock
          index={active}
          total={items.length}
          title={activeItem.title}
          count={progress.counts[active] ?? 0}
          target={targets[active]}
          done={doneSet.has(active)}
          allDone={allDone}
          onCount={() => handleCount(active)}
          onPrev={() => scrollToCard(Math.max(0, active - 1))}
          onNext={() => scrollToCard(Math.min(items.length - 1, active + 1))}
          buttonRef={countBtnRef}
        />
      ) : null}

      {/* ── Keutamaan ─────────────────────────────────────────────────── */}
      <BottomSheet open={fawaidOpen} onClose={() => setFawaidOpen(false)} title="Keutamaan">
        {fawaidItem ? (
          <>
            <p className="text-base font-bold text-brand">{fawaidItem.title}</p>
            <p className="translation-text mt-2">{fawaidItem.fawaid}</p>
            <p className="mt-4 text-[0.8125rem] text-ink-3">Sumber: {fawaidItem.source}</p>
          </>
        ) : null}
      </BottomSheet>

      {/* ── Reader settings ───────────────────────────────────────────── */}
      <BottomSheet
        open={settingsOpen}
        onClose={() => {
          setSettingsOpen(false);
          setConfirmReset(false);
        }}
        title="Pengaturan bacaan"
      >
        <div className="flex flex-col gap-6">
          <div>
            <label htmlFor="arabic-size" className="flex items-center justify-between text-[0.9375rem] font-semibold text-ink">
              Ukuran teks Arab
              <span className="tabular text-ink-3">{Math.round(settings.arabicScale * 100)}%</span>
            </label>
            <input
              id="arabic-size"
              type="range"
              className="slider"
              min={0.8}
              max={1.6}
              step={0.05}
              value={settings.arabicScale}
              onChange={(e) => updateSettings({ arabicScale: Number(e.target.value) })}
            />
            <p className="arabic-text rounded-2xl bg-sunken px-4 py-1 text-center" lang="ar" style={{ textAlign: "center" }}>
              سُبْحَانَ اللَّهِ وَبِحَمْدِهِ
            </p>
          </div>

          <SettingRow label="Tampilkan latin" hint="Cara baca dalam huruf latin">
            <Switch checked={settings.showLatin} onChange={(v) => updateSettings({ showLatin: v })} label="Tampilkan latin" />
          </SettingRow>
          <SettingRow label="Tampilkan terjemahan" hint="Arti dalam bahasa Indonesia">
            <Switch
              checked={settings.showTranslation}
              onChange={(v) => updateSettings({ showTranslation: v })}
              label="Tampilkan terjemahan"
            />
          </SettingRow>

          <div>
            <SettingRow label="Gulir otomatis" hint="Berhenti sendiri saat kamu menggulir">
              <Switch
                checked={autoScroll}
                onChange={(v) => {
                  setAutoScroll(v);
                  if (v) setSettingsOpen(false);
                }}
                label="Gulir otomatis"
              />
            </SettingRow>
            <div className="mt-3">
              <Segmented value={speed} options={SPEEDS} onChange={setSpeed} label="Kecepatan gulir" />
            </div>
          </div>

          <div className="border-t border-line pt-5">
            {confirmReset ? (
              <div>
                <p className="text-sm leading-relaxed text-ink-2">
                  Semua tanda selesai di {title} akan dihapus. Streak dan lencanamu tetap aman.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button type="button" className="btn btn-ghost" onClick={() => setConfirmReset(false)}>
                    Batal
                  </button>
                  <button type="button" className="btn btn-primary" onClick={handleReset}>
                    Ya, ulangi
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="btn btn-ghost w-full" onClick={() => setConfirmReset(true)} disabled={doneTotal === 0}>
                <Icon name="restart" size={20} />
                Ulangi dari awal
              </button>
            )}
          </div>
        </div>
      </BottomSheet>

      {autoScroll ? (
        <button
          type="button"
          onClick={() => setAutoScroll(false)}
          className="chip fixed left-1/2 top-[calc(7rem+env(safe-area-inset-top,0px))] z-30 min-h-10 -translate-x-1/2 bg-ink px-4 text-bg"
        >
          <Icon name="pause" size={14} />
          Gulir otomatis aktif · ketuk untuk berhenti
        </button>
      ) : null}

      {completion ? (
        <CompletionOverlay
          title={title}
          sharePath={`/dzikir/${slug}`}
          accent={cat?.accent}
          itemCount={items.length}
          streak={completion.streak}
          badges={completion.badges}
          onClose={() => setCompletion(null)}
        />
      ) : null}
    </div>
  );
}

function SettingRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[0.9375rem] font-semibold text-ink">{label}</p>
        {hint ? <p className="text-[0.8125rem] text-ink-3">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}
