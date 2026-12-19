"use client";

import { Check, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

import { TASK_STATUSES, type Task } from "@/entities/task";
import { Button, SegmentedControl } from "@/shared/ui";

import { useUpdateTask } from "../api/use-update-task";

export function TaskStatusControl({ task }: { task: Task }) {
  const t = useTranslations("Task.status");
  const tDrawer = useTranslations("TaskDrawer");
  const updateTask = useUpdateTask();

  return (
    <SegmentedControl
      aria-label={tDrawer("status")}
      value={task.status}
      onValueChange={(status) => updateTask.mutate({ id: task.id, patch: { status } })}
      options={TASK_STATUSES.map((status) => ({ value: status, label: t(status) }))}
      className="w-full"
    />
  );
}

/** Primary action of the drawer: "Mark done", or "Reopen" for a finished task. */
export function MarkDoneButton({ task }: { task: Task }) {
  const t = useTranslations("TaskDrawer");
  const updateTask = useUpdateTask();
  const done = task.status === "done";

  return (
    <Button
      variant={done ? "secondary" : "primary"}
      size="lg"
      onClick={() => updateTask.mutate({ id: task.id, patch: { status: done ? "todo" : "done" } })}
    >
      {done ? <RotateCcw aria-hidden /> : <Check aria-hidden />}
      {done ? t("reopen") : t("markDone")}
    </Button>
  );
}
