import type { ComponentProps } from "react";

import { cn } from "@/shared/lib";

import { type Tone, toneSoft } from "./tone";

type ChipProps = ComponentProps<"span"> & { tone?: Tone };

/** Small tinted label: project, priority, status. */
export function Chip({ tone = "gray", className, ...props }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2 text-xs font-semibold whitespace-nowrap [&_svg]:size-3",
        toneSoft[tone],
        className,
      )}
      {...props}
    />
  );
}

/** Neutral counter next to a heading, e.g. a column size. */
export function CountBadge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-6 items-center justify-center rounded-full bg-inset-strong px-1.5 text-xs font-semibold text-fg-muted tabular-nums",
        className,
      )}
      {...props}
    />
  );
}
