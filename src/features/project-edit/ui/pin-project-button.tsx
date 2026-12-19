"use client";

import { Star } from "lucide-react";
import { useTranslations } from "next-intl";

import type { Project } from "@/entities/project";
import { cn } from "@/shared/lib";
import { Button } from "@/shared/ui";

import { useUpdateProject } from "../api/use-update-project";

type PinProjectButtonProps = {
  project: Pick<Project, "id" | "name" | "pinned">;
  /** `icon`: a star (project cards); `labeled`: "Pinned" / "Pin" (project page). */
  variant?: "icon" | "labeled";
  className?: string;
};

/** Pinned projects are listed in the sidebar. */
export function PinProjectButton({ project, variant = "icon", className }: PinProjectButtonProps) {
  const t = useTranslations("Project");
  const updateProject = useUpdateProject();
  const toggle = () => updateProject.mutate({ id: project.id, patch: { pinned: !project.pinned } });
  const star = (
    <Star
      aria-hidden
      className={cn(project.pinned ? "fill-orange text-orange" : "text-fg-muted")}
    />
  );

  if (variant === "labeled") {
    return (
      <Button size="lg" aria-pressed={project.pinned} onClick={toggle} className={className}>
        {star}
        {project.pinned ? t("pinned") : t("pin")}
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-pressed={project.pinned}
      aria-label={t("pinLabel", { name: project.name })}
      onClick={toggle}
      className={className}
    >
      {star}
    </Button>
  );
}
