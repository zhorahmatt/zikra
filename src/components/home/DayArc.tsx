"use client";

import { useMemo, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@/components/motion/MotionProvider";

/**
 * The day as an arc: the sun (or, at night, the moon) sits where the clock is.
 * It is the home screen's one piece of data graphics — it shows at a glance
 * whether it is the time for dzikir pagi or dzikir petang.
 */
const W = 320;
const H = 132;
const P0 = { x: 12, y: 122 };
const P1 = { x: 160, y: -46 };
const P2 = { x: 308, y: 122 };
const PATH = `M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`;

function pointAt(t: number) {
  const u = 1 - t;
  return {
    x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x,
    y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y,
  };
}

/** Fraction of the curve's length covered at parameter t (the curve is not uniform in t). */
function lengthFraction(t: number): number {
  const steps = 64;
  let total = 0;
  let upTo = 0;
  let prev = pointAt(0);
  for (let i = 1; i <= steps; i++) {
    const p = pointAt(i / steps);
    const seg = Math.hypot(p.x - prev.x, p.y - prev.y);
    total += seg;
    if (i / steps <= t) upTo += seg;
    prev = p;
  }
  return total ? upTo / total : 0;
}

export default function DayArc({
  body,
  t,
  ends,
}: {
  body: "sun" | "moon";
  t: number | null;
  /** Labels for the two horizons, when the real rise and set times are known. */
  ends?: [string, string];
}) {
  const bodyRef = useRef<SVGGElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const rootRef = useRef<SVGSVGElement>(null);
  const last = useRef(0);
  const known = t !== null;
  const target = t ?? 0;
  const clock = useMemo(() => (body === "sun" ? ["04.00", "18.00"] : ["18.00", "04.00"]), [body]);
  const labels = ends ?? clock;

  useGSAP(
    () => {
      const g = bodyRef.current;
      const trail = trailRef.current;
      if (!known || !g || !trail) return;

      const place = (value: number) => {
        const p = pointAt(value);
        g.setAttribute("transform", `translate(${p.x} ${p.y})`);
        trail.style.strokeDashoffset = String(1 - lengthFraction(value));
      };

      if (prefersReducedMotion()) {
        place(target);
        gsap.set(rootRef.current, { autoAlpha: 1 });
        return;
      }

      // First appearance: the body travels from the horizon to "now".
      const proxy = { v: last.current };
      const first = last.current === 0;
      place(proxy.v);
      gsap.to(rootRef.current, { autoAlpha: 1, duration: 0.8, ease: "power2.out" });
      gsap.to(proxy, {
        v: target,
        duration: first ? 1.9 : 0.9,
        delay: first ? 0.35 : 0,
        ease: "power3.out",
        onUpdate: () => place(proxy.v),
      });
      last.current = target;
    },
    { dependencies: [known, target, body] }
  );

  const sun = body === "sun";

  return (
    <svg
      ref={rootRef}
      viewBox={`0 0 ${W} ${H}`}
      className="block w-full"
      style={{ visibility: "hidden", overflow: "visible" }}
      role="img"
      aria-label={sun ? "Posisi matahari saat ini" : "Posisi bulan saat ini"}
    >
      <path d={PATH} fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="2" strokeDasharray="1.5 8" strokeLinecap="round" />
      <path
        ref={trailRef}
        d={PATH}
        fill="none"
        stroke={sun ? "#ffc857" : "#d6d0ff"}
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        style={{ strokeDashoffset: 1 }}
      />
      <g ref={bodyRef}>
        <circle r="20" fill={sun ? "#ffc857" : "#d6d0ff"} opacity="0.28" />
        <circle r="11" fill={sun ? "#ffd75e" : "#f4f1ff"} stroke="#fff" strokeWidth="2.5" />
      </g>
      <text x={P0.x} y={H - 0.5} fontSize="10.5" fontWeight="600" fill="rgba(255,255,255,0.85)" style={{ fontVariantNumeric: "tabular-nums" }}>
        {labels[0]}
      </text>
      <text x={P2.x} y={H - 0.5} fontSize="10.5" fontWeight="600" textAnchor="end" fill="rgba(255,255,255,0.85)" style={{ fontVariantNumeric: "tabular-nums" }}>
        {labels[1]}
      </text>
    </svg>
  );
}
