"use client";

import { useTranslations } from "next-intl";

import type { Task } from "@/entities/task";
import { CheckCircle } from "@/shared/ui";

import { useUpdateTask } from "../api/use-update-task";

/** Marks a task done, or reopens it (back to "To do"). */
export function TaskDoneToggle({ task, className }: { task: Task; className?: string }) {
  const t = useTranslations("Task");
  const updateTask = useUpdateTask();
  const done = task.status === "done";

  return (
    <CheckCircle
      checked={done}
      label={done ? t("reopen", { title: task.title }) : t("markDone", { title: task.title })}
      onCheckedChange={(checked) =>
        updateTask.mutate({ id: task.id, patch: { status: checked ? "done" : "todo" } })
      }
      className={className}
    />
  );
}
