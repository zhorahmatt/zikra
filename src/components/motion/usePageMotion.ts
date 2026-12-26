"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@/components/motion/MotionProvider";

/**
 * Declarative reveals for one screen. Mark elements inside `scope` with:
 *
 *   <SplitText />                         word-by-word headline reveal
 *   data-reveal="fade-up|scale|fade"      single element     (+ data-reveal-delay)
 *   data-reveal-group > data-reveal-item  staggered children
 *   data-parallax="0.12"                  slow scroll drift for a media layer
 *
 * Everything animates once, on entering the viewport, and is reverted on unmount.
 * Only mark elements that exist when the screen mounts.
 */
const PRESETS: Record<string, gsap.TweenVars> = {
  "fade-up": { y: 28, autoAlpha: 0 },
  scale: { scale: 0.96, autoAlpha: 0 },
  fade: { autoAlpha: 0 },
};

function releaseInitialHide() {
  // The pre-paint guard has done its job once a screen owns its elements.
  document.documentElement.classList.remove("has-motion");
  (window as unknown as { __motionReady?: boolean }).__motionReady = true;
}

export function usePageMotion(scope: RefObject<HTMLElement | null>): void {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);

      if (prefersReducedMotion()) {
        releaseInitialHide();
        return;
      }

      q("[data-motion-text]").forEach((el) => {
        const words = el.querySelectorAll(".motion-word");
        gsap.set(el, { autoAlpha: 1 });
        gsap.fromTo(
          words,
          { yPercent: 110, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.95,
            ease: "power4.out",
            stagger: 0.06,
            delay: Number((el as HTMLElement).dataset.motionDelay || 0),
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          }
        );
      });

      q("[data-reveal-group]").forEach((group) => {
        const items = group.querySelectorAll("[data-reveal-item]");
        gsap.fromTo(
          items,
          { y: 26, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.9,
            ease: "power4.out",
            stagger: 0.075,
            delay: Number((group as HTMLElement).dataset.revealDelay || 0),
            scrollTrigger: { trigger: group, start: "top 90%", once: true },
          }
        );
      });

      q("[data-reveal]").forEach((el) => {
        const node = el as HTMLElement;
        const from = PRESETS[node.dataset.reveal || "fade-up"] ?? PRESETS["fade-up"];
        gsap.fromTo(
          node,
          from,
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.9,
            ease: "power4.out",
            delay: Number(node.dataset.revealDelay || 0),
            scrollTrigger: { trigger: node, start: "top 92%", once: true },
          }
        );
      });

      q("[data-parallax]").forEach((layer) => {
        const node = layer as HTMLElement;
        const speed = Number(node.dataset.parallax || 0.12);
        gsap.to(node, {
          yPercent: speed * 100,
          ease: "none",
          scrollTrigger: {
            trigger: node.parentElement ?? node,
            start: "top top",
            end: "bottom top",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
      });

      releaseInitialHide();
      ScrollTrigger.refresh();
    },
    { scope }
  );
}
