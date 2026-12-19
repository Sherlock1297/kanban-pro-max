import type { ReactNode } from "react";

import { cn } from "@/shared/lib";

type StatTileProps = {
  label: ReactNode;
  value: ReactNode;
  className?: string;
};

/** Small glass tile with a label and a big number. */
export function StatTile({ label, value, className }: StatTileProps) {
  return (
    <div
      className={cn(
        "glass flex min-w-0 flex-col rounded-tile px-3 py-2 sm:px-4 sm:py-2.5",
        className,
      )}
    >
      <span className="text-xs leading-snug text-fg-muted sm:text-[13px] sm:leading-normal">
        {label}
      </span>
      <span className="text-[22px] leading-tight font-semibold tracking-tight tabular-nums sm:text-[26px]">
        {value}
      </span>
    </div>
  );
}
