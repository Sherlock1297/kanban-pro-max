import { daysBetween } from "@/shared/lib";

import { type Project, isProjectActive } from "./project";

/** Any task shape with a project and a status (keeps this entity independent of `task`). */
type ProjectTaskLike = { projectId: string; status: string };

export type ProjectProgress = { total: number; done: number; open: number; ratio: number };

/** Done / total tasks per project. Projects without tasks have a ratio of 0. */
export function getProjectProgress(
  tasks: readonly ProjectTaskLike[],
): (projectId: string) => ProjectProgress {
  const counts = new Map<string, { total: number; done: number }>();
  for (const task of tasks) {
    const count = counts.get(task.projectId) ?? { total: 0, done: 0 };
    count.total++;
    if (task.status === "done") count.done++;
    counts.set(task.projectId, count);
  }
  return (projectId) => {
    const { total, done } = counts.get(projectId) ?? { total: 0, done: 0 };
    return { total, done, open: total - done, ratio: total ? done / total : 0 };
  };
}

/** How far through its schedule a project is, 0…1. */
export function timeElapsed(project: Pick<Project, "startDate" | "dueDate">, today: string) {
  const length = daysBetween(project.startDate, project.dueDate);
  if (length <= 0) return 1;
  return Math.min(1, Math.max(0, daysBetween(project.startDate, today) / length));
}

/** Points of slack before an active project counts as behind schedule. */
const ON_TRACK_TOLERANCE = 0.1;

/** Progress keeps up with the calendar (within a small tolerance). */
export const isOnTrack = (project: Project, progress: number, today: string) =>
  progress + ON_TRACK_TOLERANCE >= timeElapsed(project, today);

/** Days left including today; 0 once the due date has passed. */
export const daysLeft = (project: Pick<Project, "dueDate">, today: string) =>
  Math.max(0, daysBetween(today, project.dueDate) + 1);

export function getProjectsSummary(
  projects: readonly Project[],
  progressOf: (projectId: string) => ProjectProgress,
  today: string,
) {
  const active = projects.filter(isProjectActive);
  const month = today.slice(0, 7);
  return {
    active: active.length,
    shipped: projects.filter((project) => project.status === "shipped").length,
    inFlight: projects.filter((project) => project.status !== "shipped").length,
    /** Share of active projects on track; `null` without active projects. */
    onTrack: active.length
      ? active.filter((project) => isOnTrack(project, progressOf(project.id).ratio, today)).length /
        active.length
      : null,
    dueThisMonth: projects.filter(
      (project) => project.status !== "shipped" && project.dueDate.startsWith(month),
    ).length,
  };
}
