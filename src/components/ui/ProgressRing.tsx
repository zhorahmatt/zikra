import type { ReactNode } from "react";

/** Thin circular progress. `children` sits in the centre. */
export default function ProgressRing({
  value,
  size = 56,
  stroke = 5,
  children,
  className,
  trackClassName = "ring-track",
  fillClassName = "ring-fill",
}: {
  /** 0…1 */
  value: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
  className?: string;
  trackClassName?: string;
  fillClassName?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <span
      className={`relative inline-grid place-items-center ${className ?? ""}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className={trackClassName} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          className={fillClassName}
        />
      </svg>
      {children != null && <span className="absolute inset-0 grid place-items-center">{children}</span>}
    </span>
  );
}
