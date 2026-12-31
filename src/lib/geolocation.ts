import { locationFromPosition, type PrayerLocation } from "@/lib/prayer";

export type PositionError = "denied" | "unavailable" | "timeout" | "unsupported";
export type PositionResult = { ok: true; location: PrayerLocation } | { ok: false; error: PositionError };

export const POSITION_ERROR_COPY: Record<PositionError, string> = {
  denied: "Izin lokasi belum diberikan. Aktifkan di pengaturan browser, atau pilih kotamu dari daftar.",
  unavailable: "Lokasimu tidak ditemukan. Periksa layanan lokasi di perangkat, atau pilih kotamu dari daftar.",
  timeout: "Pencarian lokasi terlalu lama. Coba lagi, atau pilih kotamu dari daftar.",
  unsupported: "Browser ini tidak bisa membaca lokasi. Pilih kotamu dari daftar.",
};

/** Asks the browser for a position. City-level accuracy is enough and is faster than GPS. */
export function requestPosition(): Promise<PositionResult> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator) || !window.isSecureContext) {
      resolve({ ok: false, error: "unsupported" });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          ok: true,
          location: locationFromPosition(
            coords.latitude,
            coords.longitude,
            Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Jakarta"
          ),
        }),
      (err) => resolve({ ok: false, error: err.code === 1 ? "denied" : err.code === 3 ? "timeout" : "unavailable" }),
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 10 * 60_000 }
    );
  });
}

/** True only when reading the position will not open a permission prompt. */
export async function canRefreshPosition(): Promise<boolean> {
  try {
    return (await navigator.permissions.query({ name: "geolocation" })).state === "granted";
  } catch {
    return false;
  }
}
