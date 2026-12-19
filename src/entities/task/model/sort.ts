import type { Task, TaskPriority } from "./task";

export const TASK_SORTS = ["due", "priority"] as const;
export type TaskSort = (typeof TASK_SORTS)[number];

const PRIORITY_RANK: Record<TaskPriority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };

const byDue = (a: Task, b: Task) => a.dueDate.localeCompare(b.dueDate);
const byPriority = (a: Task, b: Task) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];

export function compareTasks(sort: TaskSort) {
  return sort === "due"
    ? (a: Task, b: Task) => byDue(a, b) || byPriority(a, b)
    : (a: Task, b: Task) => byPriority(a, b) || byDue(a, b);
}

/** Board order: newest first; finished tasks by completion time. */
export function compareForBoard(a: Task, b: Task) {
  if (a.completedAt && b.completedAt) return b.completedAt.localeCompare(a.completedAt);
  return b.createdAt.localeCompare(a.createdAt);
}
