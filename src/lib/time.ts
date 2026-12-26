/**
 * Local-time helpers. Everything is keyed by the device's local calendar day,
 * so "today" flips at local midnight (not UTC).
 */

export type DateKey = string; // YYYY-MM-DD, local
export type DayPhase = "morning" | "evening";

export function dateKey(d: Date = new Date()): DateKey {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseDateKey(key: DateKey): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: DateKey, n: number): DateKey {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

/** Dzikir pagi runs from Subuh until mid-afternoon; petang covers the rest. */
export function getDayPhase(d: Date = new Date()): DayPhase {
  const h = d.getHours();
  return h >= 4 && h < 15 ? "morning" : "evening";
}

/**
 * Where the sun (04:00–18:00) or the moon (18:00–04:00) sits on the day arc,
 * as a 0…1 position from the left horizon to the right horizon.
 */
export function skyPosition(d: Date = new Date()): { body: "sun" | "moon"; t: number } {
  const minutes = d.getHours() * 60 + d.getMinutes();
  const sunrise = 4 * 60;
  const sunset = 18 * 60;
  if (minutes >= sunrise && minutes < sunset) {
    return { body: "sun", t: (minutes - sunrise) / (sunset - sunrise) };
  }
  const night = 24 * 60 - sunset + sunrise;
  const since = minutes >= sunset ? minutes - sunset : minutes + 24 * 60 - sunset;
  return { body: "moon", t: since / night };
}

/** Monday-first week containing `today`. */
export function weekOf(today: DateKey): DateKey[] {
  const d = parseDateKey(today);
  const mondayOffset = (d.getDay() + 6) % 7;
  const monday = addDays(today, -mondayOffset);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export const WEEKDAY_LETTERS = ["S", "S", "R", "K", "J", "S", "M"] as const;
export const WEEKDAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;

export function formatGregorian(d: Date): string {
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" }).format(d);
}

export function formatHijri(d: Date): string | null {
  try {
    const parts = new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).formatToParts(d);
    const get = (type: string) => parts.find((p) => p.type === type)?.value;
    const day = get("day");
    const month = get("month");
    const year = get("year");
    if (!day || !month || !year) return null;
    return `${day} ${month} ${year} H`;
  } catch {
    return null;
  }
}
