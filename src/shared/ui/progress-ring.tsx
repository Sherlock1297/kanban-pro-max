import type { ReactNode } from "react";

import { cn } from "@/shared/lib";

type ProgressRingProps = {
  /** Progress from 0 to 1 (clamped). */
  value: number;
  /** Outer diameter in px. */
  size: number;
  thickness: number;
  /** Color of the arc, e.g. `text-accent` (the ring draws with `currentColor`). */
  indicatorClassName?: string;
  /** Color of the full-circle track, e.g. `text-inset-strong`. */
  trackClassName?: string;
  className?: string;
  /** Content centred inside the ring. */
  children?: ReactNode;
};

/** Circular progress: a rounded arc over a track, starting at 12 o'clock. Decorative (`aria-hidden`). */
export function ProgressRing({
  value,
  size,
  thickness,
  indicatorClassName = "text-accent",
  trackClassName = "text-inset-strong",
  className,
  children,
}: ProgressRingProps) {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, Math.max(0, value));

  return (
    <span
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg
        aria-hidden
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 -rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={thickness}
          className={trackClassName}
        />
        {progress > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            className={cn("transition-[stroke-dashoffset] duration-500", indicatorClassName)}
          />
        )}
      </svg>
      {children}
    </span>
  );
}
