"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Icon from "@/components/ui/Icon";
import { prefersReducedMotion, useLenis } from "@/components/motion/MotionProvider";

/**
 * Modal bottom sheet. Slides up over a scrim, traps the page scroll,
 * closes on scrim tap / Escape / the close button, and returns focus
 * to whatever opened it.
 */
export default function BottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  const sheetRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const getLenis = useLenis();
  // Kept in a ref so a new callback from the parent does not re-run the focus
  // effect below and pull focus out of a field inside the sheet.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useGSAP(
    () => {
      const sheet = sheetRef.current;
      const scrim = scrimRef.current;
      if (!mounted || !sheet || !scrim) return;
      const instant = prefersReducedMotion();
      if (open) {
        gsap.fromTo(scrim, { autoAlpha: 0 }, { autoAlpha: 1, duration: instant ? 0 : 0.45, ease: "power2.out" });
        gsap.fromTo(sheet, { yPercent: 100 }, { yPercent: 0, duration: instant ? 0 : 0.65, ease: "power4.out" });
      } else {
        gsap.to(scrim, { autoAlpha: 0, duration: instant ? 0 : 0.3, ease: "power2.in" });
        gsap.to(sheet, {
          yPercent: 100,
          duration: instant ? 0 : 0.38,
          ease: "power3.in",
          onComplete: () => setMounted(false),
        });
      }
    },
    { dependencies: [open, mounted] }
  );

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const scroller = getLenis();
    document.documentElement.classList.add("sheet-open");
    scroller?.stop();
    sheetRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("sheet-open");
      scroller?.start();
      opener?.focus?.({ preventScroll: true });
    };
  }, [open, getLenis]);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div ref={scrimRef} className="sheet-scrim" onClick={onClose} aria-hidden="true" />
      <div
        ref={sheetRef}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ outline: "none" }}
      >
        <div className="mx-auto mt-3 h-1.5 w-11 shrink-0 rounded-full bg-edge" aria-hidden="true" />
        <div className="flex items-center justify-between gap-3 px-6 pb-4 pt-4">
          <h2 id={titleId} className="font-display text-[1.375rem] leading-tight text-ink">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="-mr-2 grid h-11 w-11 place-items-center text-ink-3">
            <Icon name="close" size={22} />
          </button>
        </div>
        <div className="sheet-body" data-lenis-prevent>
          {children}
        </div>
      </div>
    </>,
    document.body
  );
}
