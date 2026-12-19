import { type Task, isTaskOpen } from "./task";

export type Workload = { hours: number; openTasks: number };

const EMPTY: Workload = { hours: 0, openTasks: 0 };

/** Open work per person: the estimate hours and the number of their open tasks. */
export function getWorkload(tasks: readonly Task[]): (userId: string) => Workload {
  const byUser = new Map<string, Workload>();
  for (const task of tasks) {
    if (!isTaskOpen(task)) continue;
    const current = byUser.get(task.assigneeId) ?? EMPTY;
    byUser.set(task.assigneeId, {
      hours: current.hours + task.estimateHours,
      openTasks: current.openTasks + 1,
    });
  }
  return (userId) => byUser.get(userId) ?? EMPTY;
}
