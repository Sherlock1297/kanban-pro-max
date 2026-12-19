"use client";

import { useFormatter, useTimeZone, useTranslations } from "next-intl";
import { useCallback } from "react";

import { daysBetween, isoDateToUtc, toIsoDate, useToday } from "@/shared/lib";

import { type CalendarEvent, eventEnd, eventStart } from "../model/event";

const TIME = { hour: "numeric", minute: "2-digit" } as const;

/** Formats event times in the app time zone. */
export function useFormatEvent() {
  const t = useTranslations("Event");
  const format = useFormatter();
  const timeZone = useTimeZone() ?? "UTC";
  const today = useToday();

  /** "12:30 PM" */
  const startTime = useCallback(
    (event: Pick<CalendarEvent, "startsAt">) => format.dateTime(eventStart(event), TIME),
    [format],
  );

  /** "11:45 AM" */
  const endTime = useCallback(
    (event: Pick<CalendarEvent, "startsAt" | "durationMinutes">) =>
      format.dateTime(eventEnd(event), TIME),
    [format],
  );

  /** "11:00 AM – 11:45 AM" */
  const timeRange = useCallback(
    (event: Pick<CalendarEvent, "startsAt" | "durationMinutes">) =>
      format.dateTimeRange(eventStart(event), eventEnd(event), TIME),
    [format],
  );

  /** "Today", "Tomorrow", a weekday within the week, otherwise "Dec 28". */
  const day = useCallback(
    (event: Pick<CalendarEvent, "startsAt">) => {
      const date = toIsoDate(new Date(eventStart(event)), timeZone);
      const diff = daysBetween(today, date);
      if (diff === 0) return t("today");
      if (diff === 1) return t("tomorrow");
      if (diff === -1) return t("yesterday");
      const utc = isoDateToUtc(date);
      if (diff > 1 && diff < 7) return format.dateTime(utc, { weekday: "long", timeZone: "UTC" });
      return format.dateTime(utc, { month: "short", day: "numeric", timeZone: "UTC" });
    },
    [format, t, timeZone, today],
  );

  return { startTime, endTime, timeRange, day };
}
