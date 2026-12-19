import type { FocusSession } from "@/entities/focus-session";
import { type Task, getWorkload, isTaskOpen } from "@/entities/task";
import type { User } from "@/entities/user";
import { addDays, dayRange, daysBetween, toCsv, toIsoDate } from "@/shared/lib";

export const INSIGHT_RANGES = ["7", "30", "90"] as const;
export type InsightRange = (typeof INSIGHT_RANGES)[number];
export const DEFAULT_INSIGHT_RANGE: InsightRange = "30";

export const parseInsightRange = (value: string | null | undefined): InsightRange =>
  INSIGHT_RANGES.find((range) => range === value) ?? DEFAULT_INSIGHT_RANGE;

/**
 * Instants covering the period and the one before it (`2 × days` days ending today),
 * the focus-session query of the page. Server prefetch and client use the same key.
 */
export function insightsFetchRange(today: string, days: number, timeZone: string) {
  return {
    ...dayRange(addDays(today, -(2 * days - 1)), timeZone, 2 * days),
    scope: "team" as const,
  };
}

/** `days` calendar dates ending with `last`, oldest first. */
const datesEndingOn = (last: string, days: number) =>
  Array.from({ length: days }, (_, index) => addDays(last, index - days + 1));

const DAY_MS = 86_400_000;
const average = (values: readonly number[]) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
/** Relative change; `null` when there is nothing to compare against. */
const change = (current: number, previous: number) =>
  previous ? (current - previous) / previous : null;

type PeriodStats = {
  completed: number;
  onTime: number;
  /** Share finished on or before the due day; `null` with nothing finished. */
  onTimeRate: number | null;
  focusHours: number;
  /** Average days from creation to completion. */
  cycleDays: number | null;
};

export type DailyPoint = { date: string; current: number; previous: number };

export type Insights = {
  days: number;
  current: PeriodStats;
  previous: PeriodStats;
  deltas: {
    completed: number | null;
    /** In percentage points (0.02 = 2 pts). */
    onTimeRate: number | null;
    focusHours: number | null;
    /** In days; higher is worse. */
    cycleDays: number | null;
  };
  /** Finished tasks per day, the same weekday of the previous period alongside. */
  throughput: DailyPoint[];
  /** Team focus hours per day of the period. */
  focus: { date: string; hours: number }[];
  byProject: { projectId: string; count: number }[];
  slowestOpen: { task: Task; ageDays: number }[];
  workload: { user: User; hours: number; openTasks: number }[];
};

type InsightsInput = {
  tasks: readonly Task[];
  sessions: readonly FocusSession[];
  users: readonly User[];
  today: string;
  days: number;
  timeZone: string;
};

export function getInsights({
  tasks,
  sessions,
  users,
  today,
  days,
  timeZone,
}: InsightsInput): Insights {
  const currentDates = datesEndingOn(today, days);
  const previousDates = datesEndingOn(addDays(today, -days), days);
  const localDate = (instant: string) => toIsoDate(new Date(instant), timeZone);

  const finishedOn = new Map<string, Task[]>();
  for (const task of tasks) {
    if (task.status !== "done" || !task.completedAt) continue;
    const date = localDate(task.completedAt);
    finishedOn.set(date, [...(finishedOn.get(date) ?? []), task]);
  }
  const focusMinutesOn = new Map<string, number>();
  for (const session of sessions) {
    const date = localDate(session.startedAt);
    focusMinutesOn.set(date, (focusMinutesOn.get(date) ?? 0) + session.minutes);
  }

  const finishedIn = (dates: readonly string[]) =>
    dates.flatMap((date) => finishedOn.get(date) ?? []);
  const periodStats = (dates: readonly string[]): PeriodStats => {
    const finished = finishedIn(dates);
    const onTime = finished.filter(
      (task) => task.completedAt && localDate(task.completedAt) <= task.dueDate,
    ).length;
    const focusMinutes = dates.reduce((sum, date) => sum + (focusMinutesOn.get(date) ?? 0), 0);
    return {
      completed: finished.length,
      onTime,
      onTimeRate: finished.length ? onTime / finished.length : null,
      focusHours: focusMinutes / 60,
      cycleDays: average(
        finished.map(
          (task) =>
            (Date.parse(task.completedAt ?? task.createdAt) - Date.parse(task.createdAt)) / DAY_MS,
        ),
      ),
    };
  };
  const current = periodStats(currentDates);
  const previous = periodStats(previousDates);
  const finished = finishedIn(currentDates);

  const projectCounts = new Map<string, number>();
  for (const task of finished)
    projectCounts.set(task.projectId, (projectCounts.get(task.projectId) ?? 0) + 1);

  const workloadOf = getWorkload(tasks);

  return {
    days,
    current,
    previous,
    deltas: {
      completed: change(current.completed, previous.completed),
      onTimeRate:
        current.onTimeRate !== null && previous.onTimeRate !== null
          ? current.onTimeRate - previous.onTimeRate
          : null,
      focusHours: change(current.focusHours, previous.focusHours),
      cycleDays:
        current.cycleDays !== null && previous.cycleDays !== null
          ? current.cycleDays - previous.cycleDays
          : null,
    },
    throughput: currentDates.map((date, index) => ({
      date,
      current: finishedOn.get(date)?.length ?? 0,
      previous: finishedOn.get(previousDates[index] ?? "")?.length ?? 0,
    })),
    focus: currentDates.map((date) => ({ date, hours: (focusMinutesOn.get(date) ?? 0) / 60 })),
    byProject: [...projectCounts]
      .map(([projectId, count]) => ({ projectId, count }))
      .sort((a, b) => b.count - a.count),
    slowestOpen: tasks
      .filter(isTaskOpen)
      .map((task) => ({ task, ageDays: daysBetween(localDate(task.createdAt), today) }))
      .sort((a, b) => b.ageDays - a.ageDays)
      .slice(0, 3),
    workload: users
      .map((user) => ({ user, ...workloadOf(user.id) }))
      .sort((a, b) => b.hours - a.hours),
  };
}

/** Daily numbers of the period as CSV (Export CSV). */
export function insightsToCsv(insights: Insights): string {
  return toCsv([
    ["date", "tasks_finished", "tasks_finished_previous_period", "focus_hours"],
    ...insights.throughput.map((point, index) => [
      point.date,
      point.current,
      point.previous,
      (insights.focus[index]?.hours ?? 0).toFixed(1),
    ]),
  ]);
}
