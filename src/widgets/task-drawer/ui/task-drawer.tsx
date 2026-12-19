"use client";

import { useQuery } from "@tanstack/react-query";
import { Calendar, Clock, X } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { FocusOnTaskButton } from "@/features/focus-timer";
import { TaskComments } from "@/features/task-comments";
import {
  DeleteTaskButton,
  MarkDoneButton,
  SubtaskList,
  TaskStatusControl,
} from "@/features/task-edit";
import { ProjectChip, projectQueries } from "@/entities/project";
import { type Task, TaskPriorityBadge, taskQueries, useOpenTask } from "@/entities/task";
import { UserAvatar, userQueries } from "@/entities/user";
import { Link } from "@/shared/i18n";
import { isoDateToUtc, useById } from "@/shared/lib";
import { Button, InfoTile, Sheet, SheetClose, SheetContent, SheetTitle } from "@/shared/ui";

function TaskDetails({ task }: { task: Task }) {
  const t = useTranslations("TaskDrawer");
  const tTask = useTranslations("Task");
  const format = useFormatter();
  const project = useById(useQuery(projectQueries.list()).data).get(task.projectId);
  const assignee = useById(useQuery(userQueries.list()).data).get(task.assigneeId);

  return (
    <div className="flex flex-col gap-5 p-5">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {project && <ProjectChip project={project} />}
          <TaskPriorityBadge priority={task.priority} />
        </div>
        <SheetClose asChild>
          <Button size="icon" aria-label={t("close")}>
            <X aria-hidden />
          </Button>
        </SheetClose>
      </div>

      <SheetTitle className="-mt-2 text-[28px] leading-tight font-bold tracking-tight">
        {task.title}
      </SheetTitle>

      <TaskStatusControl task={task} />

      <dl className="grid grid-cols-2 gap-2.5">
        <InfoTile label={t("assignee")}>
          {assignee && (
            <>
              <UserAvatar user={assignee} size="xs" />
              <span className="truncate">{assignee.name}</span>
            </>
          )}
        </InfoTile>
        <InfoTile label={t("due")}>
          <Calendar className="size-4 shrink-0" aria-hidden />
          <time dateTime={task.dueDate}>
            {format.dateTime(isoDateToUtc(task.dueDate), {
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            })}
          </time>
        </InfoTile>
        <InfoTile label={t("estimate")}>
          <Clock className="size-4 shrink-0" aria-hidden />
          {tTask("estimate", { hours: task.estimateHours })}
        </InfoTile>
        <InfoTile label={t("project")}>
          {project && (
            <Link href={`/projects/${project.id}`} className="truncate text-accent hover:underline">
              {project.name}
            </Link>
          )}
        </InfoTile>
      </dl>

      <SubtaskList task={task} />
      <TaskComments taskId={task.id} />

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <FocusOnTaskButton task={task} />
        <MarkDoneButton task={task} />
        <span className="ml-auto">
          <DeleteTaskButton task={task} />
        </span>
      </div>
    </div>
  );
}

/** Detail panel for the task in `?task=<id>`; closes when the task does not exist. */
export function TaskDrawer() {
  const { openTaskId, closeTask } = useOpenTask();
  const { data: tasks } = useQuery(taskQueries.list());
  const task = openTaskId ? tasks?.find((item) => item.id === openTaskId) : undefined;

  return (
    <Sheet open={Boolean(task)} onOpenChange={(open) => !open && closeTask()}>
      {task && (
        <SheetContent aria-describedby={undefined}>
          <TaskDetails task={task} />
        </SheetContent>
      )}
    </Sheet>
  );
}
