import { Check, MessageSquare } from "lucide-react";
import { useTranslations } from "next-intl";

import { type Project, ProjectChip } from "@/entities/project";
import { type Task, TaskDueDate, TaskPriorityBadge } from "@/entities/task";
import { type User, UserAvatar } from "@/entities/user";
import { cn } from "@/shared/lib";
import { toneDot } from "@/shared/ui";

/** Drag payload type: only our cards can be dropped on the columns. */
export const TASK_DRAG_TYPE = "application/x-pane-task";

type TaskCardProps = {
  task: Task;
  project?: Project;
  assignee?: User;
  onOpen: () => void;
};

export function TaskCard({ task, project, assignee, onOpen }: TaskCardProps) {
  const t = useTranslations("Task");
  const done = task.status === "done";
  const subtasksDone = task.subtasks.filter((subtask) => subtask.done).length;
  const showPriority = task.priority === "high" || task.priority === "urgent";

  return (
    <button
      type="button"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(TASK_DRAG_TYPE, task.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      onClick={onOpen}
      className="flex w-full flex-col gap-2.5 rounded-tile bg-surface-strong p-3.5 text-left shadow-[0_1px_2px_rgb(0_0_0/0.06)] transition outline-none hover:shadow-panel focus-visible:ring-2 focus-visible:ring-accent active:cursor-grabbing"
    >
      {(project || showPriority) && (
        <span className="flex items-center justify-between gap-2">
          {project && <ProjectChip project={project} className="min-w-0" />}
          {showPriority && <TaskPriorityBadge priority={task.priority} className="ml-auto" />}
        </span>
      )}

      <span className="flex items-start gap-2 text-base leading-snug font-semibold">
        {done && (
          <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg">
            <Check className="size-3" strokeWidth={3} aria-hidden />
          </span>
        )}
        {task.title}
      </span>

      {task.subtasks.length > 0 && (
        <span className="flex items-center gap-3">
          <span className="h-1 flex-1 overflow-hidden rounded-full bg-inset-strong">
            <span
              className={cn("block h-full rounded-full", toneDot[project?.color ?? "blue"])}
              style={{ width: `${(subtasksDone / task.subtasks.length) * 100}%` }}
            />
          </span>
          <span aria-hidden className="text-xs text-fg-muted tabular-nums">
            {subtasksDone}/{task.subtasks.length}
          </span>
          <span className="sr-only">
            {t("subtasksProgress", { done: subtasksDone, total: task.subtasks.length })}
          </span>
        </span>
      )}

      <span className="flex items-center gap-3">
        <TaskDueDate task={task} />
        {task.commentCount > 0 && (
          <span className="inline-flex items-center gap-1 text-[13px] text-fg-muted">
            <MessageSquare className="size-3.5" aria-hidden />
            <span aria-hidden>{task.commentCount}</span>
            <span className="sr-only">{t("comments", { count: task.commentCount })}</span>
          </span>
        )}
        {assignee && <UserAvatar user={assignee} size="xs" className="ml-auto" />}
      </span>
    </button>
  );
}
