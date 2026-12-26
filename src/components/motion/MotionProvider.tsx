"use client";

/**
 * One motion system for the whole app:
 *  - GSAP is the animation engine (ScrollTrigger for scroll-linked work).
 *  - Lenis is the only smooth-scroll engine; it is driven by GSAP's ticker so
 *    the two never drift. Touch scrolling stays native.
 *  - Under `prefers-reduced-motion` neither is started.
 */

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);
gsap.defaults({ ease: "power3.out", duration: 0.85 });

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type LenisGetter = () => Lenis | null;
const LenisContext = createContext<LenisGetter>(() => null);

/** Stable getter for the live Lenis instance (null under reduced motion). Call it inside handlers and effects. */
export function useLenis(): LenisGetter {
  return useContext(LenisContext);
}

/** Scrolls the page to `y`, through Lenis when it is running. */
export function scrollPageTo(lenis: Lenis | null, y: number, immediate = false): void {
  const top = Math.max(0, y);
  if (lenis) lenis.scrollTo(top, { immediate, duration: 0.9, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top, behavior: immediate || prefersReducedMotion() ? "auto" : "smooth" });
}

export default function MotionProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const getLenis = useCallback(() => lenisRef.current, []);
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      autoRaf: false, // GSAP's ticker is the single frame driver
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Web fonts (Arabic especially) change line heights once they land.
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // New route → new document height.
  useEffect(() => {
    lenisRef.current?.resize();
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return <LenisContext.Provider value={getLenis}>{children}</LenisContext.Provider>;
}
