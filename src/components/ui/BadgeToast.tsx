"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Icon from "@/components/ui/Icon";
import { getBadge, type BadgeId } from "@/lib/badges";
import { prefersReducedMotion } from "@/components/motion/MotionProvider";

const queue: BadgeId[] = [];
let notify: (() => void) | null = null;

/** Queue badge unlocks; the host shows them one at a time. */
export function announceBadges(ids: BadgeId[]): void {
  if (ids.length === 0) return;
  queue.push(...ids);
  notify?.();
}

const VISIBLE_MS = 3600;

export default function BadgeToastHost() {
  const [current, setCurrent] = useState<BadgeId | null>(null);
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    notify = () => setCurrent((c) => c ?? queue.shift() ?? null);
    notify();
    return () => {
      notify = null;
    };
  }, []);

  useGSAP(
    () => {
      const el = ref.current;
      if (!current || !el) return;
      const instant = prefersReducedMotion();
      const next = () => setCurrent(queue.shift() ?? null);
      gsap
        .timeline({ onComplete: next })
        .fromTo(el, { y: -28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: instant ? 0 : 0.7, ease: "power4.out" })
        .to(el, { y: -18, autoAlpha: 0, duration: instant ? 0 : 0.45, ease: "power3.in" }, `+=${VISIBLE_MS / 1000}`);
    },
    { dependencies: [current] }
  );

  if (!current) return null;
  const badge = getBadge(current);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] px-4 pt-[calc(0.75rem+env(safe-area-inset-top,0px))]">
      <Link
        ref={ref}
        href="/perjalanan"
        role="status"
        className="card pointer-events-auto mx-auto flex max-w-sm items-center gap-3 p-3 pr-4"
        style={{ visibility: "hidden", boxShadow: "var(--shadow-float)" }}
      >
        <span className="badge-medal w-12 shrink-0" data-tone={badge.tone}>
          <Icon name={badge.icon} size={26} />
        </span>
        <span className="min-w-0">
          <span className="eyebrow block" style={{ color: "var(--ember)" }}>
            Lencana baru
          </span>
          <span className="block truncate text-[0.9375rem] font-bold text-ink">{badge.name}</span>
        </span>
        <Icon name="chevron-right" size={18} className="ml-auto text-ink-3" />
      </Link>
    </div>
  );
}
