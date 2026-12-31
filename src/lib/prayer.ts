/**
 * Prayer times, worked out on the device from a position and a date.
 *
 * Inside Indonesia and its neighbours the result follows the schedule published
 * by Kemenag: sun angles of 20° (Subuh) and 18° (Isya), a safety margin
 * (ihtiyat) on each time, and always rounding to the cautious side. The margins
 * below were fitted against that schedule. Elsewhere the Muslim World League
 * angles are used.
 */
import { CalculationMethod, CalculationParameters, Coordinates, HighLatitudeRule, PrayerTimes, Rounding } from "adhan";
import { CITY_ROWS } from "@/data/cities";
import { parseDateKey, type DateKey } from "@/lib/time";
import type { IconName } from "@/components/ui/Icon";

export interface City {
  name: string;
  province: string;
  lat: number;
  lng: number;
  timeZone: string;
  /** Extra minutes on Terbit and Maghrib where Kemenag corrects for altitude. */
  horizon: number;
}

export const CITIES: City[] = CITY_ROWS.map(([name, province, lat, lng, timeZone, horizon = 0]) => ({
  name,
  province,
  lat,
  lng,
  timeZone,
  horizon,
}));

/** What the store remembers. GPS positions are rounded to about 1 km. */
export interface PrayerLocation {
  source: "gps" | "city";
  label: string;
  /** Province for a chosen city, or a note such as "Lokasi saat ini". */
  detail: string;
  lat: number;
  lng: number;
  timeZone: string;
  horizon: number;
}

export type PrayerId = "imsak" | "subuh" | "terbit" | "dzuhur" | "ashar" | "maghrib" | "isya";

export interface PrayerDef {
  id: PrayerId;
  name: string;
  icon: IconName;
  accent: string;
  /** Imsak and Terbit are markers, not prayers. */
  isPrayer: boolean;
}

export const PRAYERS: PrayerDef[] = [
  { id: "imsak", name: "Imsak", icon: "imsak", accent: "dusk", isPrayer: false },
  { id: "subuh", name: "Subuh", icon: "subuh", accent: "sky", isPrayer: true },
  { id: "terbit", name: "Terbit", icon: "sunrise", accent: "dawn", isPrayer: false },
  { id: "dzuhur", name: "Dzuhur", icon: "sun", accent: "dawn", isPrayer: true },
  { id: "ashar", name: "Ashar", icon: "ashar", accent: "teal", isPrayer: true },
  { id: "maghrib", name: "Maghrib", icon: "maghrib", accent: "rose", isPrayer: true },
  { id: "isya", name: "Isya", icon: "moon", accent: "dusk", isPrayer: true },
];

const PRAYER_BY_ID = Object.fromEntries(PRAYERS.map((p) => [p.id, p])) as Record<PrayerId, PrayerDef>;

/** On Fridays Dzuhur is shown as Jumat. */
export function prayerName(id: PrayerId, day: DateKey): string {
  return id === "dzuhur" && parseDateKey(day).getDay() === 5 ? "Jumat" : PRAYER_BY_ID[id].name;
}

export type DayTimes = Record<PrayerId, Date>;

export type MethodId = "kemenag" | "mwl";

export const METHOD_LABEL: Record<MethodId, string> = {
  kemenag: "Kriteria Kemenag RI (Subuh 20°, Isya 18°)",
  mwl: "Metode Muslim World League (Subuh 18°, Isya 17°)",
};

/** Indonesia, Malaysia, Singapore and Brunei all use 20° / 18°. */
export function methodFor(lat: number, lng: number): MethodId {
  return lat >= -11.5 && lat <= 7.5 && lng >= 94.5 && lng <= 141.5 ? "kemenag" : "mwl";
}

const MINUTE = 60_000;
const later = (d: Date, minutes: number) => new Date(Math.ceil((d.getTime() + minutes * MINUTE) / MINUTE) * MINUTE);
const earlier = (d: Date, minutes: number) => new Date(Math.floor((d.getTime() - minutes * MINUTE) / MINUTE) * MINUTE);
const isValid = (d: Date | undefined | null): d is Date => !!d && Number.isFinite(d.getTime());

/** Times for one calendar day at `place`. Null where the sun does not rise or set that day (polar regions). */
export function getDayTimes(place: Pick<PrayerLocation, "lat" | "lng" | "horizon">, day: DateKey): DayTimes | null {
  const kemenag = methodFor(place.lat, place.lng) === "kemenag";
  const coordinates = new Coordinates(place.lat, place.lng);
  const params = kemenag ? new CalculationParameters(null, 20, 18) : CalculationMethod.MuslimWorldLeague();
  params.rounding = Rounding.None;
  params.highLatitudeRule = HighLatitudeRule.recommended(coordinates);

  const raw = new PrayerTimes(coordinates, parseDateKey(day), params);
  const { fajr, sunrise, dhuhr, asr, maghrib, isha } = raw;
  if (![fajr, sunrise, dhuhr, asr, maghrib, isha].every(isValid)) return null;

  const subuh = later(fajr, kemenag ? 2 : 0);
  return {
    imsak: new Date(subuh.getTime() - 10 * MINUTE),
    subuh,
    terbit: earlier(sunrise, kemenag ? 2.65 + place.horizon : 0),
    dzuhur: later(dhuhr, kemenag ? 3 : 0),
    ashar: later(asr, kemenag ? 2 : 0),
    maghrib: later(maghrib, kemenag ? 2.75 + place.horizon : 0),
    isya: later(isha, kemenag ? 2 : 0),
  };
}

export interface PrayerMoment {
  id: PrayerId;
  at: Date;
  /** The calendar day this time belongs to, at the location. */
  day: DateKey;
}

/** The prayer whose time it is, if any, and the one coming up, across midnight. */
export function getCurrentAndNext(
  now: Date,
  days: { day: DateKey; times: DayTimes | null }[]
): { current: PrayerMoment | null; next: PrayerMoment | null } {
  const moments = days.flatMap(({ day, times }) =>
    times ? PRAYERS.filter((p) => p.isPrayer).map((p) => ({ id: p.id, at: times[p.id], day })) : []
  );
  const nextIndex = moments.findIndex((m) => m.at.getTime() > now.getTime());
  if (nextIndex === -1) return { current: moments.at(-1) ?? null, next: null };
  const next = moments[nextIndex];
  const current = moments[nextIndex - 1] ?? null;
  // Subuh ends at sunrise, not when Dzuhur begins.
  const terbit = current?.id === "subuh" ? days.find((d) => d.day === current.day)?.times?.terbit : undefined;
  return { current: terbit && now >= terbit ? null : current, next };
}

/* ── Formatting in the location's own time zone ──────────────────────────── */

const formatters = new Map<string, Intl.DateTimeFormat>();
function zoned(timeZone: string): Intl.DateTimeFormat {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    formatters.set(timeZone, f);
  }
  return f;
}

function zonedParts(d: Date, timeZone: string): Record<string, string> {
  return Object.fromEntries(zoned(timeZone).formatToParts(d).map((p) => [p.type, p.value]));
}

/** "04.19", the way Indonesian schedules print it. */
export function formatClock(d: Date, timeZone: string): string {
  const p = zonedParts(d, timeZone);
  return `${p.hour}.${p.minute}`;
}

/** The calendar day it currently is at the location. */
export function zonedDateKey(d: Date, timeZone: string): DateKey {
  const p = zonedParts(d, timeZone);
  return `${p.year}-${p.month}-${p.day}`;
}

const ZONE_SHORT: Record<string, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Pontianak": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Ujung_Pandang": "WITA",
  "Asia/Jayapura": "WIT",
};

export function zoneLabel(timeZone: string): string {
  return ZONE_SHORT[timeZone] ?? timeZone.split("/").at(-1)!.replace(/_/g, " ");
}

/** "2 jam 14 menit", rounded up so it never reads zero early. */
export function formatRemaining(ms: number): string {
  const total = Math.max(1, Math.ceil(ms / MINUTE));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} menit`;
  return m === 0 ? `${h} jam` : `${h} jam ${m} menit`;
}

/* ── Places ──────────────────────────────────────────────────────────────── */

function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((bLat - aLat) * rad) / 2) ** 2 +
    Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(((bLng - aLng) * rad) / 2) ** 2;
  return 12_742 * Math.asin(Math.sqrt(h));
}

export function locationFromCity(city: City): PrayerLocation {
  return {
    source: "city",
    label: city.name,
    detail: city.province,
    lat: city.lat,
    lng: city.lng,
    timeZone: city.timeZone,
    horizon: city.horizon,
  };
}

/**
 * Names a GPS position after the nearest bundled city, without asking any
 * server. The altitude correction is borrowed from that city when it is close.
 * A device set to a non-Indonesian time zone is treated as being abroad, so
 * Singapore is not labelled "Batam".
 */
export function locationFromPosition(lat: number, lng: number, deviceTimeZone: string): PrayerLocation {
  let nearest = CITIES[0];
  let km = Infinity;
  for (const city of CITIES) {
    const d = distanceKm(lat, lng, city.lat, city.lng);
    if (d < km) {
      km = d;
      nearest = city;
    }
  }
  const inIndonesia = deviceTimeZone in ZONE_SHORT && km <= 300;
  const known = inIndonesia && km <= 75;
  return {
    source: "gps",
    label: known ? nearest.name : "Lokasi saat ini",
    detail: known ? (km <= 15 ? "Lokasi saat ini" : "Kota terdekat dari lokasimu") : `${lat.toFixed(2)}, ${lng.toFixed(2)}`,
    lat: Math.round(lat * 100) / 100,
    lng: Math.round(lng * 100) / 100,
    timeZone: inIndonesia ? nearest.timeZone : deviceTimeZone,
    horizon: inIndonesia && km <= 25 ? nearest.horizon : 0,
  };
}

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");

/** Common names that differ from the label in the list. */
const ALIASES: Record<string, string> = {
  solo: "Surakarta",
  jogja: "Yogyakarta",
  jogjakarta: "Yogyakarta",
  tangsel: "Tangerang Selatan",
  bsd: "Tangerang Selatan",
  ujungpandang: "Makassar",
  siantar: "Pematangsiantar",
};

/** Exact names and nicknames first, then names that start with the query, then the rest, then provinces. */
export function searchCities(query: string): City[] {
  const q = plain(query);
  if (!q) return CITIES;
  const scored: { city: City; score: number }[] = [];
  const aliasTargets = Object.entries(ALIASES)
    .filter(([alias]) => q.length >= 3 && alias.startsWith(q))
    .map(([, name]) => name);
  for (const city of CITIES) {
    const name = plain(city.name);
    const score =
      ALIASES[q] === city.name || name === q
        ? 0
        : name.startsWith(q) || aliasTargets.includes(city.name)
          ? 1
          : name.includes(q)
            ? 2
            : plain(city.province).includes(q)
              ? 3
              : null;
    if (score !== null) scored.push({ city, score });
  }
  return scored.sort((a, b) => a.score - b.score).map((s) => s.city);
}
