import { type CalendarEvent, eventEnd, eventStart, isMeeting } from "@/entities/event";
import { type Task, compareTasks, isTaskOpen } from "@/entities/task";
import { addDays, toIsoDate } from "@/shared/lib";

const completedOn = (task: Task, timeZone: string) =>
  task.completedAt ? toIsoDate(new Date(task.completedAt), timeZone) : null;

/** My tasks for today: what is due (or late) and what I already finished. */
export function getMyDay(tasks: readonly Task[], meId: string, today: string, timeZone: string) {
  const mine = tasks.filter((task) => task.assigneeId === meId);
  const due = mine
    .filter((task) => isTaskOpen(task) && task.dueDate <= today)
    .sort(compareTasks("due"));
  const doneToday = mine.filter((task) => completedOn(task, timeZone) === today).length;

  return {
    /** Open, due today or earlier; earliest first. */
    due,
    doneToday,
    overdue: due.filter((task) => task.dueDate < today).length,
  };
}

/** Today's calendar seen from `now`. Events must be today's, ordered by start. */
export function getDaySchedule(events: readonly CalendarEvent[], now: number) {
  const meetings = events.filter(isMeeting);
  const remaining = events.filter((event) => eventEnd(event) > now);

  return {
    meetings: meetings.length,
    meetingsDone: meetings.filter((event) => eventEnd(event) <= now).length,
    /** Happening now or next. */
    current: remaining.at(0),
    /** The rest of the day after `current`. */
    later: remaining.slice(1),
    /** The next event that has not started yet. */
    next: events.find((event) => eventStart(event) > now),
  };
}

/** Tasks the team finished on each of the last 7 days (today last), and the 7 days before. */
export function getCompletionTrend(tasks: readonly Task[], today: string, timeZone: string) {
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 6));
  const perDay = new Map(days.map((day) => [day, 0]));
  const previousStart = addDays(today, -13);
  let previous = 0;

  for (const task of tasks) {
    const day = completedOn(task, timeZone);
    if (!day) continue;
    const count = perDay.get(day);
    if (count !== undefined) perDay.set(day, count + 1);
    else if (day >= previousStart && day < days[0]) previous++;
  }

  const total = days.reduce((sum, day) => sum + (perDay.get(day) ?? 0), 0);
  return {
    days: days.map((day) => ({ day, count: perDay.get(day) ?? 0 })),
    total,
    previous,
    /** Relative change, e.g. -0.11; `null` when the week before had nothing to compare to. */
    change: previous > 0 ? (total - previous) / previous : null,
  };
}
