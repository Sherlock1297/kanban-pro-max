import { addDays, startOfWeek, toIsoDate } from "@/shared/lib";

import { type Task, isTaskOpen } from "./task";

export type TaskStats = {
  open: number;
  /** Open tasks due from today to Sunday. */
  dueThisWeek: number;
  /** Open tasks due before today. */
  overdue: number;
  /** Tasks finished since Monday. */
  doneThisWeek: number;
  /** Projects that still have open tasks. */
  openProjects: number;
};

/** Weeks start on Monday; `today` is "YYYY-MM-DD" in `timeZone`. */
export function getTaskStats(tasks: Task[], today: string, timeZone: string): TaskStats {
  const weekStart = startOfWeek(today);
  const weekEnd = addDays(weekStart, 6);
  const openProjects = new Set<string>();
  const stats = { open: 0, dueThisWeek: 0, overdue: 0, doneThisWeek: 0 };

  for (const task of tasks) {
    if (!isTaskOpen(task)) {
      const doneOn = task.completedAt && toIsoDate(new Date(task.completedAt), timeZone);
      if (doneOn && doneOn >= weekStart && doneOn <= today) stats.doneThisWeek++;
      continue;
    }
    stats.open++;
    openProjects.add(task.projectId);
    if (task.dueDate < today) stats.overdue++;
    else if (task.dueDate <= weekEnd) stats.dueThisWeek++;
  }

  return { ...stats, openProjects: openProjects.size };
}
