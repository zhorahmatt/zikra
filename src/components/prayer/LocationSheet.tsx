"use client";

import { useState } from "react";
import BottomSheet from "@/components/ui/BottomSheet";
import Icon from "@/components/ui/Icon";
import { POSITION_ERROR_COPY, requestPosition, type PositionError } from "@/lib/geolocation";
import { CITIES, locationFromCity, searchCities, zoneLabel, type City } from "@/lib/prayer";
import { setPrayerLocation, useAppState } from "@/lib/store";

const MAJOR = ["Jakarta", "Surabaya", "Bandung", "Medan", "Semarang", "Makassar", "Palembang", "Yogyakarta", "Denpasar", "Balikpapan"];
const MAJOR_CITIES = MAJOR.map((name) => CITIES.find((c) => c.name === name)).filter((c): c is City => !!c);
const MAX_RESULTS = 30;

export default function LocationSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { prayerLocation } = useAppState();
  const [query, setQuery] = useState("");
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<PositionError | null>(null);

  const searching = query.trim().length > 0;
  const results = searching ? searchCities(query).slice(0, MAX_RESULTS) : MAJOR_CITIES;

  const finish = () => {
    setQuery("");
    setError(null);
    onClose();
  };

  const locate = async () => {
    setLocating(true);
    setError(null);
    const result = await requestPosition();
    setLocating(false);
    if (result.ok) {
      setPrayerLocation(result.location);
      finish();
    } else {
      setError(result.error);
    }
  };

  return (
    <BottomSheet open={open} onClose={finish} title="Lokasi jadwal sholat">
      {/* A steady height keeps the search field still while results narrow. */}
      <div className="min-h-[68dvh]">
        <label className="field">
          <Icon name="search" size={20} />
          <span className="sr-only-live">Cari kota</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kota atau provinsi"
            autoComplete="off"
            enterKeyHint="search"
          />
        </label>

        <button type="button" onClick={locate} disabled={locating} className="mt-3 flex min-h-16 w-full items-center gap-3.5 py-2 text-left">
          <span className="emblem-soft h-11 w-11">
            <Icon name="locate" size={22} className={locating ? "animate-pulse" : undefined} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold text-ink">{locating ? "Mencari lokasimu…" : "Gunakan lokasi saat ini"}</span>
            <span className="block text-[0.8125rem] leading-snug text-ink-3">Disimpan di perangkat ini saja, tidak dikirim ke server</span>
          </span>
          {prayerLocation?.source === "gps" && !locating ? <Icon name="check" size={24} className="text-brand" label="Dipilih" /> : null}
        </button>
        <div role="status">
          {error ? (
            <p className="mb-2 rounded-2xl bg-ember-soft px-4 py-3 text-[0.875rem] leading-snug text-ink">{POSITION_ERROR_COPY[error]}</p>
          ) : null}
        </div>

        <h3 className="mt-3 text-[0.875rem] font-bold text-ink-3">{searching ? "Hasil pencarian" : "Kota besar"}</h3>
        {results.length > 0 ? (
          <ul className="mt-1">
            {results.map((city) => {
              const selected =
                prayerLocation?.source === "city" && prayerLocation.label === city.name && prayerLocation.detail === city.province;
              return (
                <li key={`${city.name}-${city.province}`} className="border-t border-line first:border-t-0">
                  <button
                    type="button"
                    aria-pressed={selected}
                    className="flex min-h-14 w-full items-center gap-3 py-2 text-left"
                    onClick={() => {
                      setPrayerLocation(locationFromCity(city));
                      finish();
                    }}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold text-ink">{city.name}</span>
                      <span className="block text-[0.8125rem] text-ink-3">{city.province}</span>
                    </span>
                    {selected ? (
                      <Icon name="check" size={24} className="text-brand" />
                    ) : (
                      <span className="text-[0.8125rem] font-semibold text-ink-3">{zoneLabel(city.timeZone)}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-4 text-[0.9375rem] leading-relaxed text-ink-2">
            Kota itu belum ada di daftar. Coba kota terdekat, atau gunakan lokasi saat ini.
          </p>
        )}

        {prayerLocation ? (
          <button
            type="button"
            className="mt-3 min-h-11 text-[0.875rem] font-bold text-ember"
            onClick={() => {
              setPrayerLocation(null);
              finish();
            }}
          >
            Hapus lokasi tersimpan
          </button>
        ) : null}
      </div>
    </BottomSheet>
  );
}
