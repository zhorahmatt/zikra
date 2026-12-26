"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import BottomSheet from "@/components/ui/BottomSheet";
import Icon from "@/components/ui/Icon";

type Platform = "android" | "ios" | "other";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISSED_KEY = "pwa-install-dismissed-at";
const DISMISS_COOLDOWN_DAYS = 2;

function getPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  if (/android/i.test(ua)) return "android";
  return "other";
}

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && (navigator as { standalone?: boolean }).standalone === true)
  );
}

function wasDismissedRecently(): boolean {
  const ts = localStorage.getItem(DISMISSED_KEY);
  if (!ts) return false;
  const diff = Date.now() - parseInt(ts, 10);
  return diff < DISMISS_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
}

export default function PWAInstallBanner() {
  const [show, setShow] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installing, setInstalling] = useState(false);
  // Only read on the client, once there is something to show.
  const platform: Platform = show ? getPlatform() : "other";

  useEffect(() => {
    // Already installed as PWA — skip
    if (isStandalone()) return;
    // User dismissed recently — skip
    if (wasDismissedRecently()) return;

    const plat = getPlatform();

    if (plat === "android") {
      const handler = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e as BeforeInstallPromptEvent);
        setShow(true);
      };
      window.addEventListener("beforeinstallprompt", handler);
      return () => window.removeEventListener("beforeinstallprompt", handler);
    }

    if (plat === "ios") {
      // iOS Safari: show manual instructions after a short delay
      const timer = setTimeout(() => setShow(true), 4000);
      return () => clearTimeout(timer);
    }
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISSED_KEY, Date.now().toString());
    setShow(false);
  }

  async function handleInstall() {
    if (!deferredPrompt) return;
    setInstalling(true);
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShow(false);
    } else {
      dismiss();
    }
    setInstalling(false);
    setDeferredPrompt(null);
  }

  return (
    <BottomSheet open={show} onClose={dismiss} title="Pasang Dzkrr">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand">
          <Image src="/flower.svg" alt="" width={28} height={28} className="brightness-0 invert dark:invert-0" />
        </span>
        <p className="text-[0.9375rem] leading-relaxed text-ink-2">
          {platform === "ios"
            ? "Buka dengan Safari, ketuk ikon Bagikan di bawah, lalu pilih “Tambahkan ke Layar Utama”."
            : "Simpan Dzkrr di layar utama untuk akses cepat kapan saja — tanpa buka browser."}
        </p>
      </div>

      {platform === "ios" ? (
        <p className="mt-4 flex items-center gap-2.5 rounded-2xl bg-brand-soft px-4 py-3 text-[0.8125rem] font-bold text-brand">
          <Icon name="share" size={20} />
          Ketuk ikon Bagikan → “Tambahkan ke Layar Utama”
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-2.5">
        {platform === "android" ? (
          <button type="button" onClick={handleInstall} disabled={installing} className="btn btn-primary w-full disabled:opacity-70">
            <Icon name="download" size={20} />
            {installing ? "Memasang…" : "Pasang sekarang"}
          </button>
        ) : null}
        <button type="button" onClick={dismiss} className="btn btn-ghost w-full">
          {platform === "ios" ? "Sudah mengerti" : "Nanti saja"}
        </button>
      </div>
    </BottomSheet>
  );
}
