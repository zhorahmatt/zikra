"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import LocationSheet from "@/components/prayer/LocationSheet";
import { PRAYERS, formatClock, formatRemaining, prayerName, zoneLabel } from "@/lib/prayer";
import { usePrayerSchedule } from "@/lib/usePrayerSchedule";

const FIVE = PRAYERS.filter((p) => p.isPrayer);

/** Home: the next prayer and today's five times, or an invitation to set a place. */
export default function PrayerCard() {
  const state = usePrayerSchedule();
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <section data-reveal="fade-up" aria-labelledby="prayer-card-title">
      {state.status === "ready" ? (
        <ReadyCard {...state.schedule} />
      ) : (
        <div className="card flex min-h-[10.5rem] flex-col justify-between p-5" data-accent="sky">
          <div className="flex items-center gap-4">
            <span className="emblem h-14 w-14">
              <Icon name="salah" size={30} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="prayer-card-title" className="font-display text-[1.375rem] leading-tight text-ink">
                Jadwal sholat
              </h2>
              <p className="mt-0.5 text-[0.9375rem] leading-snug text-ink-2">
                {state.status === "unavailable"
                  ? `Waktu sholat di ${state.location.label} tidak bisa dihitung hari ini.`
                  : "Lihat waktu sholat hari ini di kotamu."}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary mt-4 w-full"
            disabled={state.status === "loading"}
            onClick={() => setSheetOpen(true)}
          >
            <Icon name="pin" size={20} />
            {state.status === "unavailable" ? "Ganti lokasi" : "Atur lokasi"}
          </button>
        </div>
      )}
      <LocationSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </section>
  );
}

function ReadyCard({
  now,
  today,
  times,
  next,
  location,
}: Extract<ReturnType<typeof usePrayerSchedule>, { status: "ready" }>["schedule"]) {
  const nextDef = PRAYERS.find((p) => p.id === next.id)!;
  return (
    <Link href="/jadwal-sholat" className="card pressable block p-5" data-accent={nextDef.accent}>
      <span className="flex items-center gap-4">
        <span className="emblem h-14 w-14">
          <Icon name={nextDef.icon} size={30} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[0.8125rem] font-bold text-brand">{formatRemaining(next.at.getTime() - now.getTime())} lagi</span>
          <span id="prayer-card-title" role="heading" aria-level={2} className="font-display block text-[1.625rem] leading-tight text-ink">
            {prayerName(next.id, next.day)}{" "}
            <span className="tabular">{formatClock(next.at, location.timeZone)}</span>
          </span>
          <span className="flex items-center gap-1 text-[0.8125rem] text-ink-3">
            <Icon name="pin" size={14} />
            <span className="truncate">
              {location.label} · {zoneLabel(location.timeZone)}
            </span>
          </span>
        </span>
        <Icon name="chevron-right" size={20} className="text-ink-3" />
      </span>

      <span className="mt-4 grid grid-cols-5 gap-1">
        {FIVE.map((p) => {
          const isNext = next.day === today && next.id === p.id;
          return (
            <span key={p.id} className={`rounded-xl py-2 text-center ${isNext ? "bg-brand-soft" : ""}`}>
              <span className={`block text-xs ${isNext ? "font-bold text-brand" : "font-medium text-ink-3"}`}>{prayerName(p.id, today)}</span>
              <span className={`tabular mt-0.5 block text-[0.9375rem] font-bold ${times[p.id] <= now ? "text-ink-3" : "text-ink"}`}>
                {formatClock(times[p.id], location.timeZone)}
              </span>
            </span>
          );
        })}
      </span>
    </Link>
  );
}
