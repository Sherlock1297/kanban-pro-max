"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import { useCreateTask } from "@/features/task-create";
import {
  TASK_STATUSES,
  type Task,
  type TaskStatus,
  TaskPriorityBadge,
  TaskStatusIcon,
  compareTasks,
  useFormatDueDate,
  useOpenTask,
} from "@/entities/task";
import { UserAvatar, userQueries } from "@/entities/user";
import { cn, useById } from "@/shared/lib";
import { Button, CountBadge, Panel, PanelHeader } from "@/shared/ui";

function TaskRow({ task }: { task: Task }) {
  const { openTask } = useOpenTask();
  const { today, formatDueDate } = useFormatDueDate();
  const assignee = useById(useQuery(userQueries.list()).data).get(task.assigneeId);
  const late = task.status !== "done" && task.dueDate < today;

  return (
    <li className="relative flex items-center gap-3 px-3.5 py-2.5 hover:bg-inset-strong/60">
      <button
        type="button"
        onClick={() => openTask(task.id)}
        className={cn(
          "min-w-0 flex-1 truncate text-left text-[15px] font-medium after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent",
          task.status === "done" && "text-fg-muted line-through",
        )}
      >
        {task.title}
      </button>
      {/* Only the priorities that need attention get a badge, as in the mockup. */}
      {(task.priority === "high" || task.priority === "urgent") && task.status !== "done" && (
        <TaskPriorityBadge priority={task.priority} />
      )}
      <time
        dateTime={task.dueDate}
        className={cn("text-[13px] whitespace-nowrap", late ? "text-red" : "text-fg-muted")}
      >
        {formatDueDate(task.dueDate)}
      </time>
      {assignee && <UserAvatar user={assignee} size="xs" />}
    </li>
  );
}

function TaskGroup({ status, tasks }: { status: TaskStatus; tasks: Task[] }) {
  const t = useTranslations("ProjectPage.tasks");
  const tStatus = useTranslations("Task.status");
  const listId = useId();
  // Finished work is folded away by default.
  const [open, setOpen] = useState(status !== "done");

  return (
    <section className="flex flex-col gap-2">
      <header className="flex items-center gap-2 px-1">
        <TaskStatusIcon status={status} />
        <h3 className="text-[15px] font-semibold">{tStatus(status)}</h3>
        <CountBadge>{tasks.length}</CountBadge>
        {status === "done" && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((value) => !value)}
            className="ml-auto text-sm font-semibold text-accent hover:underline"
          >
            {open ? t("hide") : t("show")}
          </button>
        )}
      </header>
      {open && (
        <ul
          id={listId}
          className="flex flex-col divide-y divide-line overflow-hidden rounded-tile bg-inset"
        >
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function ProjectTasksPanel({ projectId, tasks }: { projectId: string; tasks: Task[] }) {
  const t = useTranslations("ProjectPage.tasks");
  const { openCreateTask } = useCreateTask();
  const done = tasks.filter((task) => task.status === "done").length;
  const groups = TASK_STATUSES.map((status) => ({
    status,
    tasks: tasks.filter((task) => task.status === status).sort(compareTasks("due")),
  })).filter((group) => group.tasks.length > 0);

  return (
    <Panel className="flex flex-col gap-4">
      <PanelHeader
        title={t("title")}
        description={t("summary", { open: tasks.length - done, done })}
        action={
          <Button variant="primary" onClick={() => openCreateTask({ projectId })}>
            <Plus aria-hidden />
            {t("addTask")}
          </Button>
        }
      />
      {groups.length > 0 ? (
        groups.map((group) => <TaskGroup key={group.status} {...group} />)
      ) : (
        <p className="py-6 text-center text-sm text-fg-muted">{t("empty")}</p>
      )}
    </Panel>
  );
}
