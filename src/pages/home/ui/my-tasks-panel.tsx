"use client";

import { useQuery } from "@tanstack/react-query";
import { PartyPopper } from "lucide-react";
import { useTranslations } from "next-intl";

import { TaskDoneToggle } from "@/features/task-edit";
import { ProjectChip, projectQueries } from "@/entities/project";
import { type Task, TaskDueDate, TaskPriorityBadge, useOpenTask } from "@/entities/task";
import { Link } from "@/shared/i18n";
import { cn, useById } from "@/shared/lib";
import { Panel, PanelHeader } from "@/shared/ui";

/** My open tasks that are due today or late. */
export function MyTasksPanel({ tasks, className }: { tasks: readonly Task[]; className?: string }) {
  const t = useTranslations("Home.myTasks");
  const { openTask } = useOpenTask();
  const projectsById = useById(useQuery(projectQueries.list()).data);

  return (
    <Panel className={cn("flex flex-col gap-3", className)}>
      <PanelHeader
        title={t("title")}
        description={t("description")}
        action={
          <Link href="/tasks?mine=1" className="text-sm font-semibold text-accent hover:underline">
            {t("allTasks")}
          </Link>
        }
      />
      {tasks.length > 0 ? (
        <ul className="flex flex-col divide-y divide-line">
          {tasks.map((task) => {
            const project = projectsById.get(task.projectId);
            return (
              <li key={task.id} className="flex items-center gap-3 py-3">
                <TaskDoneToggle task={task} />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => openTask(task.id)}
                    className="truncate text-left text-[15px] font-semibold hover:underline"
                  >
                    {task.title}
                  </button>
                  <div className="flex min-w-0 items-center gap-2">
                    {project && <ProjectChip project={project} />}
                    <TaskDueDate task={task} />
                  </div>
                </div>
                <TaskPriorityBadge priority={task.priority} />
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center text-fg-muted">
          <PartyPopper className="size-6" aria-hidden />
          <p className="text-sm">{t("empty")}</p>
        </div>
      )}
    </Panel>
  );
}
