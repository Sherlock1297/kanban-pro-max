import type { ReactNode } from "react";

import { cn } from "@/shared/lib";

/** Label + value tile for detail panels. Place inside a `<dl>`. */
export function InfoTile({
  label,
  children,
  className,
}: {
  label: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1 rounded-tile bg-inset px-3.5 py-3", className)}>
      <dt className="text-[13px] text-fg-muted">{label}</dt>
      <dd className="flex min-w-0 items-center gap-2 text-[15px] font-semibold">{children}</dd>
    </div>
  );
}
