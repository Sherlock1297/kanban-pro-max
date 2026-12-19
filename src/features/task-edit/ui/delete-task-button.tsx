"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { type Task, useOpenTask } from "@/entities/task";
import { Button } from "@/shared/ui";

import { useDeleteTask } from "../api/use-delete-task";

/** Deletes the task shown in the drawer and closes the drawer. */
export function DeleteTaskButton({ task }: { task: Task }) {
  const t = useTranslations("TaskDrawer");
  const deleteTask = useDeleteTask();
  const { closeTask } = useOpenTask();

  return (
    <Button
      size="icon"
      aria-label={t("delete")}
      disabled={deleteTask.isPending}
      onClick={() => {
        closeTask();
        deleteTask.mutate(task.id);
      }}
    >
      <Trash2 aria-hidden />
    </Button>
  );
}
