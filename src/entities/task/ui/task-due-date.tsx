"use client";

import { Calendar, Check } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useCallback } from "react";

import { cn, daysBetween, isoDateToUtc, useToday } from "@/shared/lib";

import type { Task } from "../model/task";

/** "Today", "Tomorrow", a weekday within the next week, otherwise "Feb 8". */
export function useFormatDueDate() {
  const t = useTranslations("Task.due");
  const format = useFormatter();
  const today = useToday();

  const formatDueDate = useCallback(
    (dueDate: string) => {
      const diff = daysBetween(today, dueDate);
      if (diff === 0) return t("today");
      if (diff === 1) return t("tomorrow");
      if (diff === -1) return t("yesterday");
      // Plain dates are UTC midnight: format them in UTC so they never shift a day.
      const date = isoDateToUtc(dueDate);
      if (diff > 1 && diff < 7) return format.dateTime(date, { weekday: "short", timeZone: "UTC" });
      return format.dateTime(date, { month: "short", day: "numeric", timeZone: "UTC" });
    },
    [format, t, today],
  );

  return { today, formatDueDate };
}

type TaskDueDateProps = {
  task: Pick<Task, "dueDate" | "status" | "completedAt">;
  className?: string;
};

/** Due date of an open task (accent today, red when late) or the finish date of a done one. */
export function TaskDueDate({ task, className }: TaskDueDateProps) {
  const t = useTranslations("Task.due");
  const format = useFormatter();
  const { today, formatDueDate } = useFormatDueDate();

  if (task.status === "done" && task.completedAt) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-[13px] text-fg-muted", className)}>
        <Check className="size-3.5" aria-label={t("completed")} />
        <time dateTime={task.completedAt}>
          {format.dateTime(new Date(task.completedAt), { month: "short", day: "numeric" })}
        </time>
      </span>
    );
  }

  const overdue = task.dueDate < today;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap",
        task.dueDate === today ? "font-medium text-accent" : overdue ? "text-red" : "text-fg-muted",
        className,
      )}
    >
      <Calendar className="size-3.5" aria-label={overdue ? t("overdue") : t("label")} />
      <time dateTime={task.dueDate}>{formatDueDate(task.dueDate)}</time>
    </span>
  );
}
