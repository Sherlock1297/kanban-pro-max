import type { Project } from "@/entities/project";
import type { Task } from "@/entities/task";
import { addDays, daysBetween, toIsoDate } from "@/shared/lib";

export type BurnUpPoint = { date: string; done: number; total: number };

/**
 * Daily totals from the project start to today (or the due date once it has passed):
 * tasks created so far ("total") and tasks finished so far ("done").
 */
export function getBurnUp(
  project: Pick<Project, "startDate" | "dueDate">,
  tasks: readonly Task[],
  today: string,
  timeZone: string,
): BurnUpPoint[] {
  const end = today < project.dueDate ? today : project.dueDate;
  const days = daysBetween(project.startDate, end);
  if (days < 1) return [];

  const created = tasks.map((task) => toIsoDate(new Date(task.createdAt), timeZone));
  const completed = tasks.flatMap((task) =>
    task.completedAt ? [toIsoDate(new Date(task.completedAt), timeZone)] : [],
  );
  const countUntil = (dates: readonly string[], date: string) =>
    dates.filter((value) => value <= date).length;

  return Array.from({ length: days + 1 }, (_, index) => {
    const date = addDays(project.startDate, index);
    return { date, done: countUntil(completed, date), total: countUntil(created, date) };
  });
}

/** A round axis maximum: 5, 10, 20, 30, … */
export function niceMax(value: number) {
  if (value <= 5) return 5;
  if (value <= 10) return 10;
  return Math.ceil(value / 10) * 10;
}

export type ProjectActivity = { id: string; userId: string; title: string; at: string };

/** The latest finished tasks of the project. */
export function getRecentActivity(tasks: readonly Task[], limit = 3): ProjectActivity[] {
  return tasks
    .flatMap((task) =>
      task.completedAt
        ? [{ id: task.id, userId: task.assigneeId, title: task.title, at: task.completedAt }]
        : [],
    )
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, limit);
}
