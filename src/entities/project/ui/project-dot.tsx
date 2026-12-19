import { cn } from "@/shared/lib";
import { toneDot } from "@/shared/ui";

import type { ProjectColor } from "../model/project";

export function ProjectDot({ color, className }: { color: ProjectColor; className?: string }) {
  return (
    <span aria-hidden className={cn("size-2 shrink-0 rounded-full", toneDot[color], className)} />
  );
}
