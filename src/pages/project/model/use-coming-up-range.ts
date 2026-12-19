"use client";

import { useTimeZone } from "next-intl";
import { useMemo } from "react";

import { dayRange, useToday } from "@/shared/lib";

import { COMING_UP_DAYS } from "./coming-up";

/** The window of "Coming up"; the server prefetches the same one. */
export function useComingUpRange() {
  const today = useToday();
  const timeZone = useTimeZone() ?? "UTC";
  return useMemo(() => dayRange(today, timeZone, COMING_UP_DAYS), [today, timeZone]);
}
