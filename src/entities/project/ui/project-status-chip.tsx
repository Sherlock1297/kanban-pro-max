import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib";
import { Chip, type Tone, toneDot } from "@/shared/ui";

import type { ProjectStatus } from "../model/project";

const statusTone: Record<ProjectStatus, Tone> = {
  planning: "purple",
  in_progress: "green",
  in_review: "orange",
  shipped: "teal",
};

export function ProjectStatusChip({
  status,
  className,
}: {
  status: ProjectStatus;
  className?: string;
}) {
  const t = useTranslations("Project.status");
  const tone = statusTone[status];
  return (
    <Chip tone={tone} className={className}>
      {status === "shipped" ? (
        <Check aria-hidden />
      ) : (
        <span aria-hidden className={cn("size-1.5 rounded-full", toneDot[tone])} />
      )}
      {t(status)}
    </Chip>
  );
}
