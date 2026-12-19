"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { isTaskOpen, taskQueries } from "@/entities/task";
import { userQueries } from "@/entities/user";

/** Number of open tasks assigned to the current user, next to "Tasks" in the sidebar. */
export function MyOpenTasksBadge() {
  const t = useTranslations("Nav");
  const { data: tasks } = useQuery(taskQueries.list());
  const { data: me } = useQuery(userQueries.me());

  const count =
    tasks && me ? tasks.filter((task) => task.assigneeId === me.id && isTaskOpen(task)).length : 0;
  if (count === 0) return null;

  return (
    <span className="ml-auto inline-flex h-5 min-w-6 items-center justify-center rounded-full bg-inset-strong px-1.5 text-xs font-semibold text-fg-muted tabular-nums">
      <span aria-hidden>{count}</span>
      <span className="sr-only">{t("openTasks", { count })}</span>
    </span>
  );
}
