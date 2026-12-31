"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import DayArc from "@/components/home/DayArc";
import LocationSheet from "@/components/prayer/LocationSheet";
import { usePageMotion } from "@/components/motion/usePageMotion";
import {
  METHOD_LABEL,
  PRAYERS,
  formatClock,
  formatRemaining,
  getDayTimes,
  methodFor,
  prayerName,
  zoneLabel,
  type PrayerDef,
} from "@/lib/prayer";
import { usePrayerSchedule, type PrayerSchedule } from "@/lib/usePrayerSchedule";
import { WEEKDAY_NAMES, addDays, formatGregorian, formatHijri, parseDateKey, type DateKey } from "@/lib/time";

const DAYS_AHEAD = 7;

function weekday(day: DateKey): string {
  return WEEKDAY_NAMES[(parseDateKey(day).getDay() + 6) % 7];
}

export default function PrayerScreen() {
  const scope = useRef<HTMLElement>(null);
  usePageMotion(scope);

  const state = usePrayerSchedule();
  const [sheetOpen, setSheetOpen] = useState(false);
  const openSheet = () => setSheetOpen(true);

  const schedule = state.status === "ready" ? state.schedule : null;
  const location = schedule?.location ?? (state.status === "unavailable" ? state.location : null);

  return (
    <main ref={scope} style={{ paddingBottom: "var(--tabbar-space)" }}>
      <section className="prayer-hero" data-sky={schedule?.sky}>
        <div className="flex items-center justify-between gap-3 px-5 pt-[calc(0.875rem+env(safe-area-inset-top,0px))]">
          <h1 className="font-display shrink-0 whitespace-nowrap text-[clamp(1.125rem,5.8vw,1.375rem)] leading-none">Jadwal sholat</h1>
          {location ? (
            <button
              type="button"
              onClick={openSheet}
              className="icon-btn icon-btn-glass w-auto min-w-0 shrink gap-1.5 px-3.5 text-sm font-bold"
              aria-label={`Lokasi: ${location.label}. Ganti lokasi`}
            >
              <Icon name={location.source === "gps" ? "locate" : "pin"} size={18} />
              <span className="truncate">{location.label}</span>
              <Icon name="chevron-down" size={14} />
            </button>
          ) : (
            <span className="h-11" aria-hidden="true" />
          )}
        </div>

        {schedule ? (
          <NextPrayer {...schedule} />
        ) : (
          <div className="flex min-h-[19.5rem] flex-col justify-end px-5 pb-7 pt-8">
            {state.status === "loading" ? null : (
              <>
                <Icon name="salah" size={56} className="text-[#ffc857]" />
                <p className="font-display mt-4 text-[1.875rem] leading-[1.12]">
                  {state.status === "unavailable" ? "Waktu sholat belum bisa dihitung" : "Sholat tepat waktu, di mana pun kamu"}
                </p>
                <p className="mt-2 text-base leading-snug text-white/90">
                  {state.status === "unavailable"
                    ? "Di lokasi ini matahari tidak terbit atau tidak terbenam hari ini. Ikuti jadwal masjid setempat, atau pilih lokasi lain."
                    : "Atur lokasimu untuk melihat jadwal hari ini. Lokasi hanya disimpan di perangkat ini."}
                </p>
                <button type="button" className="btn btn-light mt-5 w-full" onClick={openSheet}>
                  <Icon name="pin" size={20} />
                  {state.status === "unavailable" ? "Ganti lokasi" : "Atur lokasi"}
                </button>
              </>
            )}
          </div>
        )}
      </section>

      <div className="flex flex-col gap-4 px-4 pt-4">
        {schedule ? <DaySchedule key={`${schedule.today}-${schedule.location.timeZone}`} {...schedule} /> : null}

        <Link
          href="/dzikir/dhikr-after-salah"
          className="card pressable flex items-center gap-4 p-4"
          data-accent="teal"
          data-reveal="fade-up"
        >
          <span className="emblem h-12 w-12">
            <Icon name="tasbih" size={26} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[1.0625rem] font-bold text-ink">Dzikir setelah shalat</span>
            <span className="block text-[0.875rem] text-ink-3">Lanjutkan dengan dzikir seusai salam</span>
          </span>
          <Icon name="chevron-right" size={20} className="text-ink-3" />
        </Link>

        <p className="px-1 pb-2 text-[0.875rem] leading-relaxed text-ink-3">
          {METHOD_LABEL[location ? methodFor(location.lat, location.lng) : "kemenag"]}, dihitung di perangkatmu. Waktu bisa berbeda 1–2
          menit dari jadwal resmi di daerahmu, jadi utamakan adzan masjid setempat.
        </p>
      </div>

      <LocationSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </main>
  );
}

function NextPrayer({ now, location, next, current, arc }: PrayerSchedule) {
  const tz = location.timeZone;
  const sun = arc.body === "sun";
  return (
    <div className="px-5 pb-5 pt-7">
      <p className="text-base font-semibold text-white/90">
        {current ? `Waktu ${prayerName(current.id, current.day)} · menuju` : "Menuju"} {prayerName(next.id, next.day)}
      </p>
      <p className="font-display tabular mt-1 text-[4.25rem] leading-[0.95]">
        {formatClock(next.at, tz)}
        <span className="ml-2 text-[1.125rem] tracking-normal">{zoneLabel(tz)}</span>
      </p>
      <p className="mt-2 text-[1.0625rem] font-semibold">{formatRemaining(next.at.getTime() - now.getTime())} lagi</p>
      <div className="mt-6">
        <DayArc
          body={arc.body}
          t={arc.t}
          ends={[
            `${sun ? "Terbit" : "Maghrib"} ${formatClock(arc.from, tz)}`,
            `${sun ? "Maghrib" : "Terbit"} ${formatClock(arc.to, tz)}`,
          ]}
        />
      </div>
    </div>
  );
}

function DaySchedule({ now, today, location, current, next }: PrayerSchedule) {
  const [selected, setSelected] = useState<DateKey>(today);
  const times = useMemo(() => getDayTimes(location, selected), [location, selected]);
  const date = parseDateKey(selected);
  const hijri = formatHijri(date);

  const rowState = (p: PrayerDef): "next" | "current" | "past" | "upcoming" => {
    if (next.day === selected && next.id === p.id) return "next";
    if (current?.day === selected && current.id === p.id) return "current";
    return times && times[p.id] <= now ? "past" : "upcoming";
  };

  return (
    <>
      <div className="grid grid-cols-7 gap-1" role="group" aria-label="Pilih hari">
        {Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i)).map((day) => (
          <button
            key={day}
            type="button"
            className="day-pick"
            aria-pressed={day === selected}
            aria-label={`${formatGregorian(parseDateKey(day))}${day === today ? ", hari ini" : ""}`}
            onClick={() => setSelected(day)}
          >
            <span className="text-xs font-semibold">{weekday(day).slice(0, 3)}</span>
            <span className="tabular text-[1.0625rem] font-bold">{parseDateKey(day).getDate()}</span>
          </button>
        ))}
      </div>

      <section aria-labelledby="day-title">
        <div className="px-1 pb-3">
          <h2 id="day-title" className="section-title">
            {selected === today ? "Hari ini" : formatGregorian(date)}
          </h2>
          <p className="mt-0.5 text-[0.875rem] text-ink-3">
            {[selected === today ? formatGregorian(date) : null, hijri].filter(Boolean).join(" · ")}
          </p>
        </div>

        {times ? (
          <ol className="card overflow-hidden">
            {PRAYERS.map((p) => {
              const status = rowState(p);
              const quiet = status === "past" || !p.isPrayer;
              return (
                <li key={p.id} className="prayer-row" data-accent={p.accent} data-state={status}>
                  <span className={`${status === "next" ? "emblem" : "emblem-soft"} h-10 w-10`}>
                    <Icon name={p.icon} size={22} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-base ${quiet ? "font-medium text-ink-2" : "font-bold text-ink"}`}>{prayerName(p.id, selected)}</span>
                    {status === "next" || status === "current" ? (
                      <span className="block text-[0.8125rem] font-semibold text-brand">
                        {status === "next" ? `${formatRemaining(next.at.getTime() - now.getTime())} lagi` : "Sekarang"}
                      </span>
                    ) : null}
                  </span>
                  <time
                    dateTime={times[p.id].toISOString()}
                    className={`tabular text-[1.1875rem] ${quiet ? "font-semibold text-ink-3" : "font-bold text-ink"}`}
                  >
                    {formatClock(times[p.id], location.timeZone)}
                  </time>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="card p-5 text-[0.9375rem] leading-relaxed text-ink-2">Waktu sholat tidak bisa dihitung untuk hari ini.</p>
        )}
      </section>
    </>
  );
}
