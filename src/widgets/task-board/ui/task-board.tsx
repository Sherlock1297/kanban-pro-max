"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { type DragEvent, useId, useMemo, useState } from "react";

import { useCreateTask } from "@/features/task-create";
import { useUpdateTask } from "@/features/task-edit";
import { projectQueries } from "@/entities/project";
import {
  TASK_STATUSES,
  type Task,
  type TaskStatus,
  TaskStatusIcon,
  compareForBoard,
  useOpenTask,
} from "@/entities/task";
import { userQueries } from "@/entities/user";
import { cn, useById } from "@/shared/lib";
import { Button, CountBadge } from "@/shared/ui";

import { TASK_DRAG_TYPE, TaskCard } from "./task-card";

type ColumnProps = {
  status: TaskStatus;
  tasks: Task[];
};

function BoardColumn({ status, tasks }: ColumnProps) {
  const t = useTranslations("Tasks.board");
  const tStatus = useTranslations("Task.status");
  const headingId = useId();
  const [dropTarget, setDropTarget] = useState(false);
  const { openTask } = useOpenTask();
  const { openCreateTask } = useCreateTask();
  const updateTask = useUpdateTask();
  const projects = useById(useQuery(projectQueries.list()).data);
  const users = useById(useQuery(userQueries.list()).data);

  const acceptsDrag = (event: DragEvent) => event.dataTransfer.types.includes(TASK_DRAG_TYPE);

  return (
    <section
      aria-labelledby={headingId}
      onDragOver={(event) => {
        if (!acceptsDrag(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setDropTarget(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropTarget(false);
      }}
      onDrop={(event) => {
        setDropTarget(false);
        const taskId = event.dataTransfer.getData(TASK_DRAG_TYPE);
        const alreadyHere = tasks.some((task) => task.id === taskId);
        if (taskId && !alreadyHere) updateTask.mutate({ id: taskId, patch: { status } });
      }}
      className={cn(
        "glass flex w-[min(20rem,82vw)] shrink-0 snap-start flex-col gap-2.5 rounded-panel p-2.5 transition xl:w-auto xl:min-w-0",
        dropTarget && "ring-2 ring-accent",
      )}
    >
      <header className="flex items-center gap-2 px-2 pt-1">
        <TaskStatusIcon status={status} />
        <h2 id={headingId} className="text-[17px] font-semibold">
          {tStatus(status)}
        </h2>
        <CountBadge>{tasks.length}</CountBadge>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("addTask", { status: tStatus(status) })}
          onClick={() => openCreateTask({ status })}
          className="ml-auto text-fg-muted"
        >
          <Plus aria-hidden />
        </Button>
      </header>

      <ul className="flex flex-col gap-2.5">
        {tasks.map((task) => (
          <li key={task.id}>
            <TaskCard
              task={task}
              project={projects.get(task.projectId)}
              assignee={users.get(task.assigneeId)}
              onOpen={() => openTask(task.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Kanban board: one column per status; drag a card to another column to change its status. */
export function TaskBoard({ tasks }: { tasks: Task[] }) {
  const columns = useMemo(() => {
    const byStatus = Object.fromEntries(TASK_STATUSES.map((status) => [status, [] as Task[]]));
    for (const task of tasks) byStatus[task.status].push(task);
    for (const list of Object.values(byStatus)) list.sort(compareForBoard);
    return byStatus as Record<TaskStatus, Task[]>;
  }, [tasks]);

  return (
    // Below xl the columns scroll sideways; the bleed lets them run to the screen edge.
    <div className="-mx-3 flex snap-x snap-mandatory scroll-px-3 items-start gap-4 overflow-x-auto px-3 pb-2 sm:-mx-4 sm:scroll-px-4 sm:px-4 xl:mx-0 xl:grid xl:grid-cols-4 xl:overflow-visible xl:px-0 xl:pb-0">
      {TASK_STATUSES.map((status) => (
        <BoardColumn key={status} status={status} tasks={columns[status]} />
      ))}
    </div>
  );
}
