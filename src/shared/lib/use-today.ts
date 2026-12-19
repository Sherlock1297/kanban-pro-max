"use client";

import { useNow, useTimeZone } from "next-intl";
import { useMemo } from "react";

import { dayRange, toIsoDate } from "./date";

/** Today's date ("YYYY-MM-DD") in the app time zone; rolls over at midnight. */
export function useToday(): string {
  const now = useNow({ updateInterval: 60_000 });
  const timeZone = useTimeZone() ?? "UTC";
  return toIsoDate(now, timeZone);
}

/** Start and end instants of today in the app time zone (query keys for "today" data). */
export function useTodayRange() {
  const today = useToday();
  const timeZone = useTimeZone() ?? "UTC";
  return useMemo(() => dayRange(today, timeZone), [today, timeZone]);
}
