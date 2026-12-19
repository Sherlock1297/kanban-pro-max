import { Chip } from "@/shared/ui";

import type { Project } from "../model/project";
import { ProjectDot } from "./project-dot";

export function ProjectChip({
  project,
  className,
}: {
  project: Pick<Project, "name" | "color">;
  className?: string;
}) {
  return (
    <Chip tone={project.color} className={className}>
      <ProjectDot color={project.color} className="size-1.5" />
      <span className="truncate">{project.name}</span>
    </Chip>
  );
}
