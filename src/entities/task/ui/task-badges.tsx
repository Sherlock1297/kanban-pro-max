import { Flag } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib";
import { Chip, type Tone } from "@/shared/ui";

import type { TaskPriority, TaskStatus } from "../model/task";

const PRIORITY_TONE: Record<TaskPriority, Tone> = {
  urgent: "red",
  high: "orange",
  medium: "blue",
  low: "gray",
};

export function TaskPriorityBadge({
  priority,
  className,
}: {
  priority: TaskPriority;
  className?: string;
}) {
  const t = useTranslations("Task.priority");
  return (
    <Chip tone={PRIORITY_TONE[priority]} className={className}>
      {priority === "urgent" && <Flag aria-hidden />}
      {t(priority)}
    </Chip>
  );
}

const STATUS_ICON: Record<TaskStatus, string> = {
  todo: "border-2 border-fg-subtle",
  in_progress: "bg-blue",
  in_review: "bg-purple",
  done: "bg-green",
};

/** Colored dot for a status column / group. Decorative: pair it with the status name. */
export function TaskStatusIcon({ status, className }: { status: TaskStatus; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("size-2.5 shrink-0 rounded-full", STATUS_ICON[status], className)}
    />
  );
}
