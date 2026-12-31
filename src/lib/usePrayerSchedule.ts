"use client";

import { useEffect, useMemo } from "react";
import { useNow } from "@/lib/clock";
import { canRefreshPosition, requestPosition } from "@/lib/geolocation";
import { getCurrentAndNext, getDayTimes, zonedDateKey, type DayTimes, type PrayerLocation, type PrayerMoment } from "@/lib/prayer";
import { getState, setPrayerLocation, useAppState, useHydrated } from "@/lib/store";
import { addDays, type DateKey } from "@/lib/time";

export type SkyPhase = "night" | "dawn" | "day" | "afternoon" | "dusk";

export interface PrayerSchedule {
  now: Date;
  location: PrayerLocation;
  /** Today at the location, which may differ from the device's date. */
  today: DateKey;
  times: DayTimes;
  current: PrayerMoment | null;
  next: PrayerMoment;
  sky: SkyPhase;
  /** Sun between Terbit and Maghrib, moon between Maghrib and the next Terbit. */
  arc: { body: "sun" | "moon"; t: number; from: Date; to: Date };
}

export type PrayerScheduleState =
  | { status: "loading" }
  | { status: "no-location" }
  /** The sun does not rise or set there today. */
  | { status: "unavailable"; location: PrayerLocation }
  | { status: "ready"; schedule: PrayerSchedule };

function skyPhase(now: Date, t: DayTimes): SkyPhase {
  if (now < t.subuh || now >= t.isya) return "night";
  if (now < t.terbit) return "dawn";
  if (now < t.ashar) return "day";
  if (now < t.maghrib) return "afternoon";
  return "dusk";
}

let refreshedThisVisit = false;

/** Follows a GPS location when the user has moved, only if permission is already granted. */
function useQuietGpsRefresh(location: PrayerLocation | null) {
  const usesGps = location?.source === "gps";
  useEffect(() => {
    if (!usesGps || refreshedThisVisit) return;
    refreshedThisVisit = true;
    void (async () => {
      if (!(await canRefreshPosition())) return;
      const result = await requestPosition();
      // The user may have picked a city while the position was being read.
      if (result.ok && getState().prayerLocation?.source === "gps") setPrayerLocation(result.location);
    })();
  }, [usesGps]);
}

export function usePrayerSchedule(): PrayerScheduleState {
  const hydrated = useHydrated();
  const now = useNow();
  const { prayerLocation: location } = useAppState();
  useQuietGpsRefresh(location);

  const today = now && location ? zonedDateKey(now, location.timeZone) : null;
  const days = useMemo(
    () =>
      location && today
        ? [-1, 0, 1].map((n) => {
            const day = addDays(today, n);
            return { day, times: getDayTimes(location, day) };
          })
        : null,
    [location, today]
  );

  if (!hydrated || !now) return { status: "loading" };
  if (!location || !today || !days) return { status: "no-location" };

  const [yesterday, day, tomorrow] = days.map((d) => d.times);
  const { current, next } = getCurrentAndNext(now, days);
  if (!yesterday || !day || !tomorrow || !next) return { status: "unavailable", location };

  const isDaytime = now >= day.terbit && now < day.maghrib;
  const from = isDaytime ? day.terbit : now < day.terbit ? yesterday.maghrib : day.maghrib;
  const to = isDaytime ? day.maghrib : now < day.terbit ? day.terbit : tomorrow.terbit;

  return {
    status: "ready",
    schedule: {
      now,
      location,
      today,
      times: day,
      current,
      next,
      sky: skyPhase(now, day),
      arc: {
        body: isDaytime ? "sun" : "moon",
        t: (now.getTime() - from.getTime()) / (to.getTime() - from.getTime()),
        from,
        to,
      },
    },
  };
}
