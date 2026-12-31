"use client";

/**
 * Single localStorage-backed store for everything the app remembers:
 * reader settings, per-category progress, the daily log (streaks),
 * lifetime totals, badges and the free tasbih counter.
 *
 * No backend — it all stays on the device.
 */

import { useSyncExternalStore } from "react";
import { CATEGORIES, getCategory } from "@/lib/dzikr";
import { addDays, dateKey, type DateKey } from "@/lib/time";
import type { BadgeId } from "@/lib/badges";
import type { PrayerLocation } from "@/lib/prayer";

const STORAGE_KEY = "zikra_state_v2";
const LEGACY_PROGRESS_PREFIX = "zikra_progress_";

export interface Settings {
  /** Voice clip when a dzikir / session is completed. */
  sound: boolean;
  /** Soft bead tick on every count. */
  tapSound: boolean;
  haptics: boolean;
  /** Multiplier for Arabic text size (0.8 – 1.6). */
  arabicScale: number;
  showLatin: boolean;
  showTranslation: boolean;
}

export interface CategoryProgress {
  /** Local day this progress belongs to (routines reset when the day changes). */
  date: DateKey;
  done: number[];
  /** Repeat counts for items that are read more than once, keyed by item index. */
  counts: Record<string, number>;
}

export interface DayLog {
  items: number;
  taps: number;
  /** Category slugs fully completed on this day. */
  sessions: string[];
}

export interface TasbihState {
  presetId: string;
  /** 0 = no target (free counting). */
  target: number;
  count: number;
  rounds: number;
}

export interface AppState {
  v: 2;
  settings: Settings;
  progress: Record<string, CategoryProgress>;
  days: Record<DateKey, DayLog>;
  totals: { items: number; taps: number; sessions: number; bestStreak: number };
  badges: Partial<Record<BadgeId, string>>;
  tasbih: TasbihState;
  /** Where prayer times are worked out for; null until the user picks a place. */
  prayerLocation: PrayerLocation | null;
}

export const DEFAULT_STATE: AppState = {
  v: 2,
  settings: {
    sound: true,
    tapSound: false,
    haptics: true,
    arabicScale: 1,
    showLatin: false,
    showTranslation: true,
  },
  progress: {},
  days: {},
  totals: { items: 0, taps: 0, sessions: 0, bestStreak: 0 },
  badges: {},
  tasbih: { presetId: "subhanallah", target: 33, count: 0, rounds: 0 },
  prayerLocation: null,
};

/* ── Persistence ─────────────────────────────────────────────────────────── */

let state: AppState = DEFAULT_STATE;
let loaded = false;
const listeners = new Set<() => void>();

function migrateLegacy(): AppState {
  // v1 kept `zikra_progress_<slug>` = { currentIndex, completedIndices, lastReadAt }.
  const next: AppState = { ...DEFAULT_STATE, progress: {} };
  for (const cat of CATEGORIES) {
    try {
      const raw = localStorage.getItem(LEGACY_PROGRESS_PREFIX + cat.slug);
      if (!raw) continue;
      const old = JSON.parse(raw) as { completedIndices?: number[]; lastReadAt?: string };
      if (!Array.isArray(old.completedIndices) || old.completedIndices.length === 0) continue;
      const date = old.lastReadAt ? dateKey(new Date(old.lastReadAt)) : dateKey();
      next.progress[cat.slug] = { date, done: old.completedIndices.filter((i) => i < cat.count), counts: {} };
    } catch {
      /* ignore a corrupt legacy entry */
    }
  }
  return next;
}

function load(): void {
  loaded = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      state = {
        ...DEFAULT_STATE,
        ...parsed,
        v: 2,
        settings: { ...DEFAULT_STATE.settings, ...parsed.settings },
        totals: { ...DEFAULT_STATE.totals, ...parsed.totals },
        tasbih: { ...DEFAULT_STATE.tasbih, ...parsed.tasbih },
      };
    } else {
      state = migrateLegacy();
    }
  } catch {
    state = DEFAULT_STATE;
  }
}

function persist(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked — keep working in memory */
  }
}

export function getState(): AppState {
  if (!loaded && typeof window !== "undefined") load();
  return state;
}

function setState(next: AppState): void {
  state = next;
  persist();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    load();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const getServerSnapshot = () => DEFAULT_STATE;

/** Reactive view of the whole store. Server and first hydration pass see the defaults. */
export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getServerSnapshot);
}

const noopSubscribe = () => () => {};
/** False during SSR/hydration, true afterwards — for anything that depends on the clock. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

/* ── Selectors (pure) ────────────────────────────────────────────────────── */

const EMPTY_PROGRESS: CategoryProgress = { date: "", done: [], counts: {} };

/** Progress for a category as of `today`. Routines start fresh every day. */
export function selectProgress(s: AppState, slug: string, today: DateKey): CategoryProgress {
  const p = s.progress[slug];
  if (!p) return EMPTY_PROGRESS;
  const cat = getCategory(slug);
  if (cat?.kind === "routine" && p.date !== today) return EMPTY_PROGRESS;
  return p;
}

/** A day keeps the streak alive once one dzikir is completed or 33 tasbih are counted. */
export function isActiveDay(log: DayLog | undefined): boolean {
  return !!log && (log.items > 0 || log.taps >= 33);
}

/** Consecutive active days ending today — or yesterday, while today is still open. */
export function selectStreak(s: AppState, today: DateKey): number {
  let cursor = isActiveDay(s.days[today]) ? today : addDays(today, -1);
  let n = 0;
  while (isActiveDay(s.days[cursor])) {
    n++;
    cursor = addDays(cursor, -1);
  }
  return n;
}

/* ── Badge evaluation ────────────────────────────────────────────────────── */

function evaluateBadges(s: AppState, today: DateKey): AppState & { newBadges: BadgeId[] } {
  const day = s.days[today];
  const streak = selectStreak(s, today);
  const sessionsEver = new Set(Object.values(s.days).flatMap((d) => d.sessions));
  const earned: Record<BadgeId, boolean> = {
    "first-step": s.totals.items >= 1,
    "first-session": s.totals.sessions >= 1,
    morning: sessionsEver.has("morning-dhikr"),
    evening: sessionsEver.has("evening-dhikr"),
    "full-day": !!day && day.sessions.includes("morning-dhikr") && day.sessions.includes("evening-dhikr"),
    "after-salah": sessionsEver.has("dhikr-after-salah"),
    "streak-3": streak >= 3,
    "streak-7": streak >= 7,
    "streak-30": streak >= 30,
    "items-100": s.totals.items >= 100,
    "tasbih-round": s.tasbih.rounds >= 1,
    "taps-1000": s.totals.taps >= 1000,
  };
  const newBadges = (Object.keys(earned) as BadgeId[]).filter((id) => earned[id] && !s.badges[id]);
  const stamp = new Date().toISOString();
  const badges = { ...s.badges };
  for (const id of newBadges) badges[id] = stamp;
  const bestStreak = Math.max(s.totals.bestStreak, streak);
  return { ...s, badges, totals: { ...s.totals, bestStreak }, newBadges };
}

function commit(next: AppState, today: DateKey): BadgeId[] {
  const { newBadges, ...evaluated } = evaluateBadges(next, today);
  setState(evaluated);
  return newBadges;
}

function withDay(s: AppState, today: DateKey, patch: (d: DayLog) => DayLog): AppState {
  const current = s.days[today] ?? { items: 0, taps: 0, sessions: [] };
  return { ...s, days: { ...s.days, [today]: patch(current) } };
}

/* ── Actions ─────────────────────────────────────────────────────────────── */

export interface ReadResult {
  itemDone: boolean;
  sessionDone: boolean;
  count: number;
  newBadges: BadgeId[];
  streak: number;
}

/**
 * One tap on a dzikir. `target` is how many times it is read (1 for most).
 * Reaching the target completes the item; completing every item completes the session.
 */
export function recordRead(slug: string, index: number, target: number, total: number): ReadResult {
  const today = dateKey();
  let s = getState();
  const base = selectProgress(s, slug, today);
  if (base.done.includes(index)) {
    return { itemDone: false, sessionDone: false, count: target, newBadges: [], streak: selectStreak(s, today) };
  }

  const count = Math.min(target, (base.counts[index] ?? 0) + 1);
  const itemDone = count >= target;
  const done = itemDone ? [...base.done, index] : base.done;
  const sessionDone = itemDone && done.length >= total;

  s = {
    ...s,
    progress: {
      ...s.progress,
      [slug]: { date: today, done, counts: { ...base.counts, [index]: count } },
    },
    totals: {
      ...s.totals,
      taps: s.totals.taps + (target > 1 ? 1 : 0),
      items: s.totals.items + (itemDone ? 1 : 0),
      sessions: s.totals.sessions + (sessionDone ? 1 : 0),
    },
  };
  s = withDay(s, today, (d) => ({
    items: d.items + (itemDone ? 1 : 0),
    taps: d.taps + (target > 1 ? 1 : 0),
    sessions: sessionDone && !d.sessions.includes(slug) ? [...d.sessions, slug] : d.sessions,
  }));

  const newBadges = commit(s, today);
  return { itemDone, sessionDone, count, newBadges, streak: selectStreak(getState(), today) };
}

/** Clears today's marks for one category. Lifetime totals and streak stay. */
export function resetCategory(slug: string): void {
  const s = getState();
  const progress = { ...s.progress };
  delete progress[slug];
  setState({ ...s, progress });
}

export interface TasbihResult {
  count: number;
  roundDone: boolean;
  newBadges: BadgeId[];
}

export function tasbihTap(): TasbihResult {
  const today = dateKey();
  let s = getState();
  const t = s.tasbih;
  const next = t.count + 1;
  const roundDone = t.target > 0 && next >= t.target;
  s = {
    ...s,
    tasbih: { ...t, count: roundDone ? 0 : next, rounds: t.rounds + (roundDone ? 1 : 0) },
    totals: { ...s.totals, taps: s.totals.taps + 1 },
  };
  s = withDay(s, today, (d) => ({ ...d, taps: d.taps + 1 }));
  const newBadges = commit(s, today);
  return { count: roundDone ? t.target : next, roundDone, newBadges };
}

export function tasbihUndo(): void {
  const today = dateKey();
  let s = getState();
  if (s.tasbih.count === 0) return;
  s = {
    ...s,
    tasbih: { ...s.tasbih, count: s.tasbih.count - 1 },
    totals: { ...s.totals, taps: Math.max(0, s.totals.taps - 1) },
  };
  s = withDay(s, today, (d) => ({ ...d, taps: Math.max(0, d.taps - 1) }));
  setState(s);
}

export function setTasbih(patch: Partial<TasbihState>): void {
  const s = getState();
  setState({ ...s, tasbih: { ...s.tasbih, ...patch } });
}

export function updateSettings(patch: Partial<Settings>): void {
  const s = getState();
  setState({ ...s, settings: { ...s.settings, ...patch } });
}

export function setPrayerLocation(prayerLocation: PrayerLocation | null): void {
  setState({ ...getState(), prayerLocation });
}

/** Wipes progress, streaks and badges. Reader settings and the prayer-time location are kept. */
export function resetAllData(): void {
  const s = getState();
  for (const cat of CATEGORIES) {
    try {
      localStorage.removeItem(LEGACY_PROGRESS_PREFIX + cat.slug);
    } catch {
      /* ignore */
    }
  }
  setState({ ...DEFAULT_STATE, settings: s.settings, prayerLocation: s.prayerLocation });
}
