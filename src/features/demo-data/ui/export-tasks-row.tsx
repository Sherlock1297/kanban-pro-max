"use client";

import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useTranslations } from "next-intl";

import { projectQueries } from "@/entities/project";
import { taskQueries } from "@/entities/task";
import { userQueries } from "@/entities/user";
import { downloadTextFile, toCsv, useById, useToday } from "@/shared/lib";

import { ActionRow } from "./action-row";

const COLUMNS = [
  "id",
  "title",
  "project",
  "assignee",
  "status",
  "priority",
  "due_date",
  "estimate_hours",
  "subtasks_done",
  "subtasks_total",
  "created_at",
  "completed_at",
] as const;

/** Every task as one CSV row, built in the browser from the loaded lists. */
export function ExportTasksRow() {
  const t = useTranslations("Settings.data");
  const today = useToday();
  const { data: tasks } = useQuery(taskQueries.list());
  const projectsById = useById(useQuery(projectQueries.list()).data);
  const usersById = useById(useQuery(userQueries.list()).data);

  const exportTasks = () => {
    if (!tasks) return;
    const csv = toCsv([
      COLUMNS,
      ...tasks.map((task) => [
        task.id,
        task.title,
        projectsById.get(task.projectId)?.name ?? task.projectId,
        usersById.get(task.assigneeId)?.name ?? task.assigneeId,
        task.status,
        task.priority,
        task.dueDate,
        task.estimateHours,
        task.subtasks.filter((subtask) => subtask.done).length,
        task.subtasks.length,
        task.createdAt,
        task.completedAt,
      ]),
    ]);
    downloadTextFile(`tasks-${today}.csv`, csv);
  };

  return (
    <ActionRow
      icon={<Download />}
      tone="green"
      title={t("export.title")}
      description={t("export.description", { count: tasks?.length ?? 0 })}
      disabled={!tasks}
      onClick={exportTasks}
    />
  );
}
