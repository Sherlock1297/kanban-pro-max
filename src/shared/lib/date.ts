/**
 * Helpers for calendar dates as ISO strings ("YYYY-MM-DD").
 * Plain dates carry no time zone, so all arithmetic happens in UTC.
 */

const DAY_MS = 86_400_000;

const toUtcMs = (isoDate: string) => Date.parse(`${isoDate}T00:00:00Z`);

/** Calendar date of an instant in the given time zone. */
export function toIsoDate(instant: Date, timeZone: string): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
}

export function addDays(isoDate: string, days: number): string {
  return new Date(toUtcMs(isoDate) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / DAY_MS);
}

/** Monday of the week that contains the date. */
export function startOfWeek(isoDate: string): string {
  const weekday = new Date(toUtcMs(isoDate)).getUTCDay(); // 0 = Sunday
  return addDays(isoDate, -((weekday + 6) % 7));
}

/**
 * A plain date as a `Date` at UTC midnight.
 * Format it with `timeZone: "UTC"` so it never shifts to the previous day.
 */
export function isoDateToUtc(isoDate: string): Date {
  return new Date(toUtcMs(isoDate));
}

/** Offset of the time zone from UTC at the given instant, in milliseconds. */
export function timeZoneOffsetMs(instantMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instantMs);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  const wallClockAsUtc = Date.UTC(
    value("year"),
    value("month") - 1,
    value("day"),
    value("hour"),
    value("minute"),
    value("second"),
  );
  return wallClockAsUtc - Math.floor(instantMs / 1000) * 1000;
}

/**
 * The instant at which the wall clock in `timeZone` shows `isoDate` `time` ("HH:mm").
 * Returned as an ISO string in UTC, e.g. "2026-12-18T09:30:00.000Z".
 */
export function zonedTimeToInstant(isoDate: string, time: string, timeZone: string): string {
  const wallClockAsUtc = Date.parse(`${isoDate}T${time}:00Z`);
  // Two passes settle the offset around daylight-saving switches.
  const guess = wallClockAsUtc - timeZoneOffsetMs(wallClockAsUtc, timeZone);
  return new Date(wallClockAsUtc - timeZoneOffsetMs(guess, timeZone)).toISOString();
}

/** Start (inclusive) and end (exclusive) instants of a calendar day in the time zone. */
export function dayRange(isoDate: string, timeZone: string, days = 1) {
  return {
    from: zonedTimeToInstant(isoDate, "00:00", timeZone),
    to: zonedTimeToInstant(addDays(isoDate, days), "00:00", timeZone),
  };
}
