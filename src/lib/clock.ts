"use client";

import { useMemo, useSyncExternalStore } from "react";

/**
 * The current time, minute-resolution, as a React value.
 * `null` on the server and during hydration so server and client markup agree;
 * the real clock arrives right after.
 */
let minuteStamp = 0;

function readMinute(): number {
  return Math.floor(Date.now() / 60_000);
}

function subscribe(listener: () => void): () => void {
  const update = () => {
    const m = readMinute();
    if (m !== minuteStamp) {
      minuteStamp = m;
      listener();
    }
  };
  const id = window.setInterval(update, 15_000);
  document.addEventListener("visibilitychange", update);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", update);
  };
}

function getSnapshot(): number {
  if (!minuteStamp) minuteStamp = readMinute();
  return minuteStamp;
}

export function useNow(): Date | null {
  const minute = useSyncExternalStore(subscribe, getSnapshot, () => 0);
  return useMemo(() => (minute ? new Date(minute * 60_000) : null), [minute]);
}
