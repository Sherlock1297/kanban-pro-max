"use client";

import { useTranslations } from "next-intl";

import { useToggleMilestone } from "@/features/project-edit";
import { type Project, nextMilestone, sortMilestones } from "@/entities/project";
import { cn, useFormatIsoDate, useToday } from "@/shared/lib";
import { CheckCircle, Chip, Panel, PanelHeader } from "@/shared/ui";

export function MilestonesPanel({ project }: { project: Project }) {
  const t = useTranslations("ProjectPage.milestones");
  const today = useToday();
  const { formatDate, formatFromToday } = useFormatIsoDate();
  const toggleMilestone = useToggleMilestone();
  const milestones = sortMilestones(project.milestones);
  const next = nextMilestone(project);
  const reached = milestones.filter((milestone) => milestone.done).length;

  return (
    <Panel className="flex flex-col gap-4">
      <PanelHeader
        title={t("title")}
        description={
          milestones.length > 0 ? t("reached", { reached, total: milestones.length }) : undefined
        }
      />
      {milestones.length > 0 ? (
        <ol className="flex flex-col">
          {milestones.map((milestone, index) => {
            const late = !milestone.done && milestone.date < today;
            return (
              <li key={milestone.id} className="relative flex gap-3 pb-5 last:pb-0">
                {/* The line linking this milestone to the next one. */}
                {index < milestones.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-7 bottom-1 left-3 w-0.5 -translate-x-1/2 rounded-full bg-line"
                  />
                )}
                <CheckCircle
                  checked={milestone.done}
                  onCheckedChange={(done) =>
                    toggleMilestone.mutate({
                      projectId: project.id,
                      milestoneId: milestone.id,
                      done,
                    })
                  }
                  label={t("toggle", { title: milestone.title })}
                  className={cn(milestone.id === next?.id && "ring-4 ring-accent/15")}
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      "truncate text-[15px] font-semibold",
                      milestone.done && "text-fg-muted",
                    )}
                  >
                    {milestone.title}
                  </span>
                  <span className={cn("text-[13px]", late ? "text-red" : "text-fg-muted")}>
                    <time dateTime={milestone.date}>{formatDate(milestone.date)}</time>
                    {" · "}
                    {milestone.done ? t("done") : formatFromToday(milestone.date, today)}
                  </span>
                </div>
                {milestone.id === next?.id && <Chip className="self-center">{t("next")}</Chip>}
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="py-4 text-sm text-fg-muted">{t("empty")}</p>
      )}
    </Panel>
  );
}
