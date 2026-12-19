"use client";

import { type DateTimeFormatOptions, useFormatter } from "next-intl";
import { useCallback } from "react";

import { isoDateToUtc } from "./date";

/**
 * Formatters for plain dates ("YYYY-MM-DD"). They format in UTC, so a date never shifts
 * to the previous day in a time zone west of UTC.
 */
export function useFormatIsoDate() {
  const format = useFormatter();

  /** "Dec 22" by default. */
  const formatDate = useCallback(
    (isoDate: string, options: DateTimeFormatOptions = { month: "short", day: "numeric" }) =>
      format.dateTime(isoDateToUtc(isoDate), { ...options, timeZone: "UTC" }),
    [format],
  );

  /** "in 4 days", "tomorrow", "3 days ago". */
  const formatFromToday = useCallback(
    (isoDate: string, today: string) =>
      format.relativeTime(isoDateToUtc(isoDate), { now: isoDateToUtc(today), unit: "day" }),
    [format],
  );

  return { formatDate, formatFromToday };
}
