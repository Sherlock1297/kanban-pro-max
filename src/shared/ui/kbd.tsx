import type { ComponentProps } from "react";

import { cn } from "@/shared/lib";

export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 items-center rounded-md bg-inset-strong px-1.5 font-sans text-[11px] font-semibold text-fg-muted",
        className,
      )}
      {...props}
    />
  );
}
