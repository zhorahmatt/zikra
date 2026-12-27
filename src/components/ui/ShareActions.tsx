"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Icon from "@/components/ui/Icon";
import { absoluteUrl } from "@/lib/site";

const noop = () => () => {};

function legacyCopy(value: string): boolean {
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  field.remove();
  return ok;
}

/**
 * Invite someone else to the reading. The device's own share sheet where the
 * browser has one (so it reaches WhatsApp, Instagram, X and the rest), a
 * WhatsApp link where it does not, and "copy link" always.
 * The message is an invitation, not a report of what the reader has done.
 */
export default function ShareActions({
  title,
  path,
  tone = "plain",
}: {
  /** Name of the reading, e.g. "Dzikir Pagi". */
  title: string;
  /** Path of the page to share, e.g. "/dzikir/morning-dhikr". */
  path: string;
  /** "light" sits on a filled, coloured ground. */
  tone?: "plain" | "light";
}) {
  const url = absoluteUrl(path);
  const text = `Yuk baca ${title} hari ini. Teks Arab, latin, dan terjemahannya ada di Dzkrr, gratis tanpa akun.`;

  const canShare = useSyncExternalStore(
    noop,
    () => typeof navigator.share === "function",
    () => false
  );
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  const share = async () => {
    try {
      await navigator.share({ title: `${title} — Dzkrr`, text, url });
    } catch {
      // The reader closed the share sheet: nothing to do.
    }
  };

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      ok = legacyCopy(url);
    }
    setCopied(ok ? "done" : "failed");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied("idle"), 2400);
  };

  const button = `btn gap-1.5 whitespace-nowrap px-2 text-[0.9375rem] ${tone === "light" ? "btn-outline-light" : "btn-ghost"}`;

  return (
    <div className="w-full">
      <p className={`text-[0.9375rem] font-semibold ${tone === "light" ? "text-white/90" : "text-ink-2"}`}>
        Ajak yang lain ikut membaca
      </p>
      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        {canShare ? (
          <button type="button" className={button} onClick={share}>
            <Icon name="share" size={20} />
            Bagikan
          </button>
        ) : (
          <a
            className={button}
            href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="whatsapp" size={20} />
            WhatsApp
          </a>
        )}
        <button type="button" className={button} onClick={copy}>
          <Icon name={copied === "done" ? "check-line" : "link"} size={20} />
          {copied === "done" ? "Tersalin" : copied === "failed" ? "Coba lagi" : "Salin tautan"}
        </button>
      </div>
      <p className="sr-only-live" role="status" aria-live="polite">
        {copied === "done" ? "Tautan tersalin" : copied === "failed" ? "Tautan gagal disalin" : ""}
      </p>
    </div>
  );
}
