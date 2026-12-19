import { addDays, dayRange, startOfWeek } from "@/shared/lib";

export const CALENDAR_VIEWS = ["month", "week"] as const;
export type CalendarView = (typeof CALENDAR_VIEWS)[number];

/** Six full weeks, so the month grid keeps its height from month to month. */
const MONTH_GRID_DAYS = 42;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A real calendar date in "YYYY-MM-DD" form (rejects "2026-02-31"). */
export function isIsoDate(value: string | null | undefined): value is string {
  if (!value || !ISO_DATE.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
}

export const firstOfMonth = (isoDate: string) => `${isoDate.slice(0, 7)}-01`;

export function addMonths(isoDate: string, months: number) {
  const [year, month] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + months, 1)).toISOString().slice(0, 10);
}

export type CalendarSearchParams = {
  view?: string | null;
  date?: string | null;
  day?: string | null;
};

export type CalendarState = {
  view: CalendarView;
  /** Any date in the shown month or week. */
  anchor: string;
  /** The day listed next to the month grid. */
  selectedDay: string;
};

/**
 * The calendar state from the URL: `?view=week&date=2026-12-14&day=2026-12-21`.
 * Missing or invalid values fall back to today.
 */
export function resolveCalendarState(params: CalendarSearchParams, today: string): CalendarState {
  const view: CalendarView = params.view === "week" ? "week" : "month";
  const anchor = isIsoDate(params.date) ? params.date : today;
  const inShownMonth = (date: string) => date.slice(0, 7) === anchor.slice(0, 7);
  const selectedDay = isIsoDate(params.day)
    ? params.day
    : inShownMonth(today)
      ? today
      : firstOfMonth(anchor);
  return { view, anchor, selectedDay };
}

/** The dates on screen: 42 days from the Monday before the 1st, or one Monday-to-Sunday week. */
export function visibleDates(view: CalendarView, anchor: string): string[] {
  const start = startOfWeek(view === "month" ? firstOfMonth(anchor) : anchor);
  const length = view === "month" ? MONTH_GRID_DAYS : 7;
  return Array.from({ length }, (_, index) => addDays(start, index));
}

/** The event query range of the shown dates. */
export function visibleRange(view: CalendarView, anchor: string, timeZone: string) {
  const dates = visibleDates(view, anchor);
  return dayRange(dates[0], timeZone, dates.length);
}

/** The anchor one month or one week before (`-1`) or after (`1`). */
export const shiftAnchor = (view: CalendarView, anchor: string, step: -1 | 1) =>
  view === "month" ? addMonths(firstOfMonth(anchor), step) : addDays(startOfWeek(anchor), step * 7);

/** Minutes since midnight on the wall clock of the time zone. */
export function minutesOfDay(instantMs: number, timeZone: string) {
  const [hours, minutes] = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(instantMs)
    .split(":")
    .map(Number);
  return hours * 60 + minutes;
}

export type Laned<T> = T & { lane: number; lanes: number };

/**
 * Side-by-side columns for overlapping items of one day (`start`/`end` in minutes):
 * each item gets the first free lane; a group of overlapping items shares one lane count.
 */
export function layoutLanes<T extends { start: number; end: number }>(
  items: readonly T[],
): Laned<T>[] {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end);
  const result: Laned<T>[] = [];
  let group: Laned<T>[] = [];
  let laneEnds: number[] = [];
  let groupEnd = -Infinity;

  const closeGroup = () => {
    for (const item of group) item.lanes = laneEnds.length;
    group = [];
    laneEnds = [];
  };

  for (const item of sorted) {
    if (item.start >= groupEnd) closeGroup();
    let lane = laneEnds.findIndex((end) => end <= item.start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = item.end;
    const laned = { ...item, lane, lanes: 1 };
    group.push(laned);
    result.push(laned);
    groupEnd = Math.max(groupEnd, item.end);
  }
  closeGroup();
  return result;
}
