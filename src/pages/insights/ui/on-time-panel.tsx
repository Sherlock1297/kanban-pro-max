import { useQuery } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";

import { ProjectChip, projectQueries } from "@/entities/project";
import { type Task, useOpenTask } from "@/entities/task";
import { UserAvatar, firstName, userQueries } from "@/entities/user";
import { cn, useById } from "@/shared/lib";
import { Panel, PanelHeader } from "@/shared/ui";

type OnTimePanelProps = {
  onTime: number;
  late: number;
  days: number;
  slowestOpen: readonly { task: Task; ageDays: number }[];
  className?: string;
};

/** Share of tasks finished by their due day, and the open tasks that have waited longest. */
export function OnTimePanel({ onTime, late, days, slowestOpen, className }: OnTimePanelProps) {
  const t = useTranslations("Insights.onTime");
  const format = useFormatter();
  const { openTask } = useOpenTask();
  const usersById = useById(useQuery(userQueries.list()).data);
  const projectsById = useById(useQuery(projectQueries.list()).data);
  const finished = onTime + late;

  return (
    <Panel className={cn("flex flex-col gap-4", className)}>
      <PanelHeader title={t("title")} description={t("description", { days })} />

      {finished === 0 ? (
        <p className="text-sm text-fg-muted">{t("empty")}</p>
      ) : (
        <>
          <p className="flex items-baseline gap-2">
            <span className="text-[56px] leading-none font-bold tracking-[-0.04em] tabular-nums">
              {format.number(Math.round((onTime / finished) * 100))}
              <span className="ml-0.5 text-[28px] font-semibold">%</span>
            </span>
            <span className="text-[15px] text-fg-muted">{t("caption")}</span>
          </p>
          {/* Two shares of one whole, a 2px surface gap between them. */}
          <div aria-hidden className="flex h-3 gap-0.5">
            {onTime > 0 && (
              <div className="rounded-full bg-green" style={{ flexGrow: onTime, minWidth: 12 }} />
            )}
            {late > 0 && (
              <div className="rounded-full bg-red" style={{ flexGrow: late, minWidth: 12 }} />
            )}
          </div>
          <ul className="flex items-center gap-5 text-sm text-fg-muted">
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="size-2 rounded-full bg-green" />
              {t.rich("onTime", {
                count: onTime,
                strong: (chunks) => <strong className="font-semibold text-fg">{chunks}</strong>,
              })}
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="size-2 rounded-full bg-red" />
              {t.rich("late", {
                count: late,
                strong: (chunks) => <strong className="font-semibold text-fg">{chunks}</strong>,
              })}
            </li>
          </ul>
        </>
      )}

      {slowestOpen.length > 0 && (
        <section className="flex flex-col gap-1">
          <h3 className="text-[13px] font-medium text-fg-muted">{t("slowest")}</h3>
          <ul className="flex flex-col divide-y divide-line">
            {slowestOpen.map(({ task, ageDays }) => {
              const assignee = usersById.get(task.assigneeId);
              const project = projectsById.get(task.projectId);
              return (
                <li key={task.id} className="relative flex items-center gap-3 py-2.5">
                  {assignee && <UserAvatar user={assignee} size="sm" />}
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => openTask(task.id)}
                      className="truncate text-left text-[15px] font-medium after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
                    >
                      {task.title}
                    </button>
                    <span className="flex min-w-0 items-center gap-2 text-[13px] text-fg-muted">
                      {project && <ProjectChip project={project} />}
                      {assignee && <span className="truncate">{firstName(assignee)}</span>}
                    </span>
                  </div>
                  <span className="flex flex-col items-end leading-tight">
                    <span className="text-lg font-bold tabular-nums">
                      {t("age", { days: ageDays })}
                    </span>
                    <span className="text-xs text-fg-muted">{t("open")}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </Panel>
  );
}
