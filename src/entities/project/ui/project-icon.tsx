import {
  ChartColumn,
  Flame,
  LayoutGrid,
  Leaf,
  type LucideIcon,
  Rocket,
  Smartphone,
} from "lucide-react";

import { cn } from "@/shared/lib";

import type { ProjectColor, ProjectIcon } from "../model/project";

export const projectIcons: Record<ProjectIcon, LucideIcon> = {
  rocket: Rocket,
  smartphone: Smartphone,
  "layout-grid": LayoutGrid,
  leaf: Leaf,
  flame: Flame,
  "chart-column": ChartColumn,
};

// Literal class names so Tailwind can find them.
const gradient: Record<ProjectColor, string> = {
  blue: "from-blue/65 to-blue",
  purple: "from-purple/65 to-purple",
  pink: "from-pink/65 to-pink",
  green: "from-green/65 to-green",
  orange: "from-orange/65 to-orange",
  teal: "from-teal/65 to-teal",
};

const sizes = {
  md: "size-12 rounded-[14px] [&_svg]:size-5",
  lg: "size-14 rounded-2xl [&_svg]:size-6",
};

/** The project's icon on a glossy tile in its color. */
export function ProjectIconTile({
  project,
  size = "md",
  className,
}: {
  project: { icon: ProjectIcon; color: ProjectColor };
  size?: keyof typeof sizes;
  className?: string;
}) {
  const Icon = projectIcons[project.icon];
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-linear-to-br text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_8px_18px_-8px_rgb(0_0_0/0.35)]",
        gradient[project.color],
        sizes[size],
        className,
      )}
    >
      <Icon strokeWidth={2.25} />
    </span>
  );
}
