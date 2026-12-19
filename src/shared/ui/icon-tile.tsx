import type { ReactNode } from "react";

import { cn } from "@/shared/lib";

import { type Tone, toneDot } from "./tone";

/** A small colored square behind an icon, as in the Settings lists. */
export function IconTile({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-lg text-white [&_svg]:size-4",
        toneDot[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
